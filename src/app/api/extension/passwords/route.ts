import { NextRequest, NextResponse } from "next/server";
import { getExtensionUser } from "@/lib/getExtensionUser";
import { getClientIdByEmail } from "@/lib/getClientIdByEmail";
import { connectDB } from "@/lib/mongodb";
import Password from "@/models/Password";
import { encryptPassword, decryptPassword } from "@/lib/passwordEncryption";

/** Build filter by client_id (resolved from DB by email). Legacy docs without client_id included by userEmail. */
function passwordFilter(clientId: string | null, userEmail: string) {
  if (clientId) {
    return {
      $or: [
        { client_id: clientId },
        { userEmail: userEmail, client_id: null },
      ],
    };
  }
  return { userEmail: userEmail };
}

export async function GET(req: NextRequest) {
  const user = await getExtensionUser(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  try {
    await connectDB();
    const clientId = await getClientIdByEmail(user.email);
    const filter = passwordFilter(clientId, user.email);
    const items = await Password.find(filter).sort({ createdAt: -1 }).lean();
    const itemsWithDecrypted = (
      items as { password?: string; client_id?: string; notes?: string; _id?: unknown; [k: string]: unknown }[]
    ).map((item) => ({
      ...item,
      _id: item._id?.toString?.(),
      client_id: item.client_id ?? null,
      password: item.password ? decryptPassword(item.password) : "",
      notes: item.notes ?? "",
    }));
    return NextResponse.json({ items: itemsWithDecrypted });
  } catch (error) {
    console.error("Extension GET passwords error:", error);
    return NextResponse.json({ message: "Failed to load passwords" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getExtensionUser(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  try {
    const clientId = await getClientIdByEmail(user.email);
    if (!clientId) {
      return NextResponse.json(
        { message: "Could not resolve client. Please sign in again from the extension." },
        { status: 500 }
      );
    }
    const { title, url, username, password, notes } = await req.json();
    if (!title || !password) {
      return NextResponse.json({ message: "Title and password are required" }, { status: 400 });
    }
    await connectDB();
    const encryptedPassword = encryptPassword(password);
    const created = await Password.create({
      client_id: clientId,
      userEmail: user.email,
      title: String(title),
      url: url ? String(url) : undefined,
      username: username ? String(username) : undefined,
      password: encryptedPassword,
      notes: notes != null ? String(notes) : undefined,
    });
    const obj = created.toObject ? created.toObject() : (created as Record<string, unknown>);
    (obj as Record<string, unknown>).password = password;
    (obj as Record<string, unknown>)._id = (obj as { _id?: { toString: () => string } })._id?.toString?.();
    return NextResponse.json(obj, { status: 201 });
  } catch (error) {
    console.error("Extension POST password error:", error);
    return NextResponse.json({ message: "Failed to save password" }, { status: 500 });
  }
}
