import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, getClientIdByEmail } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import { hasActiveSubscription } from "@/lib/subscription";
import { encryptPassword, decryptPassword } from "@/lib/passwordEncryption";
import User from "@/models/User";
import Password from "@/models/Password";

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function passwordFilter(
  clientId: string | null,
  userEmail: string,
  isAdmin: boolean,
  targetClientId?: string | null
) {
  if (isAdmin && targetClientId) return { client_id: targetClientId };
  const escapedEmail = userEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (clientId) {
    return {
      $or: [
        { client_id: clientId },
        {
          $and: [
            { $or: [{ userEmail: userEmail }, { userEmail: new RegExp(`^${escapedEmail}$`, "i") }] },
            { $or: [{ client_id: null }, { client_id: { $exists: false } }] },
          ],
        },
      ],
    };
  }
  return { $or: [{ userEmail: userEmail }, { userEmail: new RegExp(`^${escapedEmail}$`, "i") }] };
}

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    await connectDB();
    const dbUser = await User.findOne({ email: user.email });
    const subscriptionEnd =
      dbUser?.subscription_end ?? (dbUser as { SubscriptionEnd?: Date })?.SubscriptionEnd;
    if (!hasActiveSubscription(subscriptionEnd)) {
      return NextResponse.json(
        { message: "Subscription required", redirect: "/plans" },
        { status: 403 }
      );
    }
    const clientId = await getClientIdByEmail(user.email);
    const { searchParams } = new URL(req.url);
    const clientIdParam = user.isAdmin ? searchParams.get("client_id") : null;
    const filter = passwordFilter(clientId, user.email, user.isAdmin, clientIdParam);

    const search = searchParams.get("search")?.trim() || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "15", 10)));
    const skip = (page - 1) * limit;

    const baseFilter = filter as Record<string, unknown>;
    const searchFilter = search
      ? {
          $and: [
            baseFilter,
            {
              $or: [
                { title: new RegExp(escapeRegex(search), "i") },
                { url: new RegExp(escapeRegex(search), "i") },
                { username: new RegExp(escapeRegex(search), "i") },
              ],
            },
          ],
        }
      : baseFilter;

    const [items, total] = await Promise.all([
      Password.find(searchFilter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Password.countDocuments(searchFilter),
    ]);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    const itemsWithDecrypted = (
      items as { password?: string; client_id?: string; [k: string]: unknown }[]
    ).map((item) => ({
      ...item,
      client_id: item.client_id ?? null,
      password: item.password ? decryptPassword(item.password) : "",
    }));

    return NextResponse.json(
      { items: itemsWithDecrypted, total, page, totalPages },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/passwords error:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to load passwords" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  await connectDB();
  const dbUser = await User.findOne({ email: user.email });
  const subscriptionEnd =
    dbUser?.subscription_end ?? (dbUser as { SubscriptionEnd?: Date })?.SubscriptionEnd;
  if (!hasActiveSubscription(subscriptionEnd)) {
    return NextResponse.json(
      { message: "Subscription required", redirect: "/plans" },
      { status: 403 }
    );
  }
  try {
    const clientId = await getClientIdByEmail(user.email);
    if (!clientId) {
      return NextResponse.json(
        { message: "Could not resolve client. Please sign out and sign in again." },
        { status: 500 }
      );
    }
    const { title, url, username, password } = await req.json();
    if (!title || !password) {
      return NextResponse.json(
        { message: "Title and password are required" },
        { status: 400 }
      );
    }
    const encryptedPassword = encryptPassword(password);
    const created = await Password.create({
      client_id: clientId,
      userEmail: user.email,
      title,
      url,
      username,
      password: encryptedPassword,
    });
    const createdObj = created.toObject ? created.toObject() : (created as Record<string, unknown>);
    (createdObj as Record<string, unknown>).password = password;
    (createdObj as Record<string, unknown>).client_id = clientId;
    return NextResponse.json(createdObj, { status: 201 });
  } catch (error) {
    console.error("Error creating password:", error);
    return NextResponse.json(
      { message: "Failed to save password" },
      { status: 500 }
    );
  }
}
