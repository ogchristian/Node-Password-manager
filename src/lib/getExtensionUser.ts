import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { hasActiveSubscription } from "@/lib/subscription";
import { verifyExtensionToken, type ExtensionTokenPayload } from "@/lib/extensionAuth";

export type ExtensionUser = ExtensionTokenPayload;

/** Returns the extension user from Bearer token and validates subscription; null if unauthorized or no active subscription. */
export async function getExtensionUser(req: NextRequest): Promise<ExtensionUser | null> {
  const auth = req.headers.get("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return null;
  const payload = verifyExtensionToken(token);
  if (!payload) return null;
  await connectDB();
  const dbUser = await User.findOne({ email: payload.email });
  const subscriptionEnd = dbUser?.subscription_end;
  if (!hasActiveSubscription(subscriptionEnd)) return null;
  return payload;
}
