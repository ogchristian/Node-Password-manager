import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { ensureClientId } from "@/lib/ensureClientId";

/** Resolves the client_id for a user by email (from DB). Ensures client_id exists. Use for storing and querying passwords/notes. */
export async function getClientIdByEmail(email: string): Promise<string | null> {
  await connectDB();
  const normalized = email.trim().toLowerCase();
  let user = await User.findOne({ email: normalized });
  if (!user) user = await User.findOne({ Email: email });
  if (!user) return null;
  const withClientId = await ensureClientId(user);
  return (withClientId as { client_id?: string }).client_id ?? null;
}
