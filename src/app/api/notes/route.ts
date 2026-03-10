import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, getClientIdByEmail } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import { hasActiveSubscription } from "@/lib/subscription";
import User from "@/models/User";
import Note from "@/models/Note";

function noteFilter(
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
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const clientId = await getClientIdByEmail(user.email);
  const { searchParams } = new URL(req.url);
  const clientIdParam = user.isAdmin ? searchParams.get("client_id") : null;
  const filter = noteFilter(clientId, user.email, user.isAdmin, clientIdParam);
  await connectDB();

  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "15", 10)));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Note.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Note.countDocuments(filter),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const itemsWithClientId = (
    items as { client_id?: string; [k: string]: unknown }[]
  ).map((item) => ({ ...item, client_id: item.client_id ?? null }));

  return NextResponse.json(
    { items: itemsWithClientId, total, page, totalPages },
    { status: 200 }
  );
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
    const { title, content } = await req.json();
    if (!title || !content) {
      return NextResponse.json(
        { message: "Title and content are required" },
        { status: 400 }
      );
    }
    const created = await Note.create({
      client_id: clientId,
      userEmail: user.email,
      title,
      content,
      createdBy: user.name,
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Error creating note:", error);
    return NextResponse.json(
      { message: "Failed to save note" },
      { status: 500 }
    );
  }
}
