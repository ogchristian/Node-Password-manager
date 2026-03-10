import { getServerSession } from "next-auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { authOptions } from "@/lib/authOptions";
import { ensureClientId } from "@/lib/ensureClientId";

export type CurrentUser = {
  email: string;
  name: string;
  client_id: string;
  isAdmin: boolean;
};

/** Resolves the client_id for a user by email (from DB). Ensures client_id exists. Use for storing and querying passwords/notes. Case-insensitive email match. */
export async function getClientIdByEmail(email: string): Promise<string | null> {
  await connectDB();
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  let user = await User.findOne({ email: normalized });
  if (!user) user = await User.findOne({ email: new RegExp(`^${normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") });
  if (!user) user = await User.findOne({ Email: new RegExp(`^${normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") });
  if (!user) return null;
  const withClientId = await ensureClientId(user);
  return (withClientId as { client_id?: string }).client_id ?? null;
}

/** Returns current user with client_id for session-based auth (dashboard / web). */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;

  const isAdmin = (session.user as { isAdmin?: boolean }).isAdmin === true;

  if ((session.user as { client_id?: string }).client_id) {
    return {
      email: session.user.email,
      name: session.user.name ?? session.user.email,
      client_id: (session.user as { client_id: string }).client_id,
      isAdmin,
    };
  }

  await connectDB();
  let user = await User.findOne({ email: session.user.email });
  if (!user) user = await User.findOne({ Email: session.user.email });
  if (!user) return null;
  const withClientId = await ensureClientId(user);
  const email =
    (withClientId as { email?: string }).email ??
    (withClientId as { Email?: string }).Email ??
    session.user.email;
  const name =
    (withClientId as { name?: string }).name ??
    (withClientId as { email?: string }).email ??
    email;
  const client_id = (withClientId as { client_id?: string }).client_id;
  if (!client_id) return null;
  return { email, name, client_id, isAdmin };
}
