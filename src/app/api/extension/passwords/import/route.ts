import { NextRequest, NextResponse } from "next/server";
import { getExtensionUser } from "@/lib/getExtensionUser";
import { getClientIdByEmail } from "@/lib/getClientIdByEmail";
import { connectDB } from "@/lib/mongodb";
import Password from "@/models/Password";
import { encryptPassword } from "@/lib/passwordEncryption";

type ImportItem = {
  title: string;
  url?: string;
  username?: string;
  password: string;
  notes?: string;
};

/**
 * POST /api/extension/passwords/import
 * Body: { items: ImportItem[] } — same format as CSV: name/title, url, username, password, note.
 * Inserts all items for the authenticated user. Returns { imported: number }.
 */
export async function POST(req: NextRequest) {
  const user = await getExtensionUser(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  try {
    const clientId = await getClientIdByEmail(user.email);
    if (!clientId) {
      return NextResponse.json(
        { message: "Could not resolve client. Please sign in again." },
        { status: 500 }
      );
    }
    const { items } = (await req.json()) as { items?: ImportItem[] };
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { message: "Body must include a non-empty 'items' array. Each item: { title, password, url?, username?, notes? }." },
        { status: 400 }
      );
    }
    await connectDB();
    let imported = 0;
    for (const row of items) {
      const title = row?.title != null ? String(row.title).trim() : "";
      const password = row?.password != null ? String(row.password) : "";
      if (!title || !password) continue;
      await Password.create({
        client_id: clientId,
        userEmail: user.email,
        title,
        url: row.url != null ? String(row.url).trim() : undefined,
        username: row.username != null ? String(row.username).trim() : undefined,
        password: encryptPassword(password),
        notes: row.notes != null ? String(row.notes).trim() : undefined,
      });
      imported++;
    }
    return NextResponse.json({ imported });
  } catch (error) {
    console.error("Extension POST passwords/import error:", error);
    return NextResponse.json({ message: "Failed to import passwords" }, { status: 500 });
  }
}
