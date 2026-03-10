import crypto from "crypto";
import User from "@/models/User";

type UserDoc = Awaited<ReturnType<typeof User.findOne>>;

/** Ensures the user has a stable client_id (so passwords/notes survive email change). Returns the user doc. */
export async function ensureClientId(user: NonNullable<UserDoc>): Promise<NonNullable<UserDoc>> {
  if (user.client_id) return user;
  (user as { client_id?: string }).client_id = crypto.randomUUID();
  await user.save();
  return user;
}
