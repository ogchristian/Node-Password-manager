import { NextRequest, NextResponse } from "next/server";
import { getExtensionUser } from "@/lib/getExtensionUser";
import { getClientIdByEmail } from "@/lib/getClientIdByEmail";
import { connectDB } from "@/lib/mongodb";
import Password from "@/models/Password";
import { encryptPassword, decryptPassword } from "@/lib/passwordEncryption";

function ownershipFilter(clientId: string | null, userEmail: string, id: string) {
  if (clientId) {
    return { _id: id, $or: [{ client_id: clientId }, { userEmail: userEmail }] };
  }
  return { _id: id, userEmail: userEmail };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getExtensionUser(req);
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    await connectDB();
    const clientId = await getClientIdByEmail(user.email);
    const filter = ownershipFilter(clientId, user.email, id);
    const doc = await Password.findOne(filter).lean();
    if (!doc) return NextResponse.json({ message: "Not found" }, { status: 404 });
    const item = doc as { password?: string; client_id?: string; _id?: unknown; [k: string]: unknown };
    return NextResponse.json({
      ...item,
      _id: item._id?.toString?.(),
      client_id: item.client_id ?? null,
      password: item.password ? decryptPassword(item.password) : "",
    });
  } catch (error) {
    console.error("Extension GET password error:", error);
    return NextResponse.json({ message: "Failed to load password" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getExtensionUser(req);
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    const body = await req.json();
    const { title, url, username, password, notes } = body;
    await connectDB();
    const clientId = await getClientIdByEmail(user.email);
    const filter = ownershipFilter(clientId, user.email, id);
    const update: Record<string, unknown> = {};
    if (title !== undefined) update.title = String(title);
    if (url !== undefined) update.url = url ? String(url) : "";
    if (username !== undefined) update.username = username ? String(username) : "";
    if (password !== undefined) update.password = encryptPassword(password);
    if (notes !== undefined) update.notes = notes != null ? String(notes) : "";
    const updated = await Password.findOneAndUpdate(filter, { $set: update }, { new: true }).lean();
    if (!updated) return NextResponse.json({ message: "Not found" }, { status: 404 });
    const item = updated as { password?: string; _id?: unknown; [k: string]: unknown };
    return NextResponse.json({
      ...item,
      _id: item._id?.toString?.(),
      password: item.password ? decryptPassword(item.password) : (body.password ?? ""),
    });
  } catch (error) {
    console.error("Extension PUT password error:", error);
    return NextResponse.json({ message: "Failed to update password" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getExtensionUser(req);
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    await connectDB();
    const clientId = await getClientIdByEmail(user.email);
    const filter = ownershipFilter(clientId, user.email, id);
    const deleted = await Password.findOneAndDelete(filter);
    if (!deleted) return NextResponse.json({ message: "Not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Extension DELETE password error:", error);
    return NextResponse.json({ message: "Failed to delete" }, { status: 500 });
  }
}
