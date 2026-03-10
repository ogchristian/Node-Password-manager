import { NextRequest, NextResponse } from "next/server";
import { getExtensionUser } from "@/lib/getExtensionUser";
import { getClientIdByEmail } from "@/lib/getClientIdByEmail";
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/Note";

/** Build filter by client_id (resolved from DB by email). Legacy docs without client_id included by userEmail. */
function noteFilter(clientId: string | null, userEmail: string) {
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

/**
 * GET /api/extension/notes
 * Returns all notes for the extension user.
 * Auth: Authorization: Bearer <extension_token>
 */
export async function GET(req: NextRequest) {
  const user = await getExtensionUser(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  try {
    await connectDB();
    const clientId = await getClientIdByEmail(user.email);
    const filter = noteFilter(clientId, user.email);
    const items = await Note.find(filter)
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();
    const itemsWithClientId = (
      items as { client_id?: string; _id?: unknown; [k: string]: unknown }[]
    ).map((item) => ({
      ...item,
      _id: item._id?.toString?.(),
      client_id: item.client_id ?? null,
    }));
    // Return a JSON object so clients can deserialize to NotesResponse (e.g. { items: [...] })
    return NextResponse.json({ items: itemsWithClientId });
  } catch (error) {
    console.error("Extension GET notes error:", error);
    return NextResponse.json(
      { message: "Failed to load notes" },
      { status: 500 }
    );
  }
}
