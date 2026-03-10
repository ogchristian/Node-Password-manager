import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export type AdminUser = { email: string };

/**
 * Use in admin API routes. Returns the current user's email if they are an admin
 * (isAdmin in DB or listed in ADMIN_EMAILS). Otherwise returns null (caller should return 403).
 * This matches the logic used by the admin page so API and page stay in sync.
 */
export async function requireAdmin(): Promise<AdminUser | null> {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.trim()?.toLowerCase();
  if (!email) return null;

  await connectDB();
  const dbUser = await User.findOne({ $or: [{ email }, { Email: email }] }).lean();
  const dbIsAdmin = dbUser && (dbUser as { isAdmin?: boolean }).isAdmin === true;
  const adminEmails = process.env.ADMIN_EMAILS
    ? process.env.ADMIN_EMAILS.split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean)
    : [];
  const emailIsAdmin = adminEmails.includes(email);

  if (dbIsAdmin || emailIsAdmin) return { email };
  return null;
}
