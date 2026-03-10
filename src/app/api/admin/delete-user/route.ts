import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Password from "@/models/Password";
import Note from "@/models/Note";

/** POST /api/admin/delete-user — delete a user and all their passwords/notes (admin only). Body: { userId: string } */
export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { userId } = await req.json();
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ message: "userId is required" }, { status: 400 });
    }

    await connectDB();

    const user = await User.findById(userId).select("email client_id").lean();
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const email = (user as { email?: string }).email ?? (user as { Email?: string }).Email;
    const clientId = (user as { client_id?: string }).client_id;

    if (!email) {
      return NextResponse.json({ message: "User has no email" }, { status: 400 });
    }

    // Prevent deleting yourself
    if (admin.email && admin.email.toLowerCase() === String(email).toLowerCase()) {
      return NextResponse.json(
        { message: "You cannot delete your own admin account" },
        { status: 400 }
      );
    }

    // Delete all passwords and notes for this user (by userEmail or client_id)
    const deleteFilter: Record<string, unknown> = clientId
      ? { $or: [{ userEmail: email }, { client_id: clientId }] }
      : { userEmail: email };

    await Promise.all([
      Password.deleteMany(deleteFilter),
      Note.deleteMany(deleteFilter),
    ]);

    await User.findByIdAndDelete(userId);

    return NextResponse.json(
      { message: "User deleted successfully", deletedEmail: email },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/admin/delete-user error:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to delete user" },
      { status: 500 }
    );
  }
}
