import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { hasActiveSubscription } from "@/lib/subscription";
import { verifyExtensionToken } from "@/lib/extensionAuth";

/**
 * GET /api/extension/status
 * Requires: Authorization: Bearer <token>
 * Returns: { active: boolean, subscription_end?: string } — heartbeat for desktop app to check subscription every 30 min.
 * 401 if token missing/invalid; 200 with active: true/false based on subscription.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = req.headers.get("authorization");
    const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
    if (!token) {
      return NextResponse.json({ active: false, message: "Unauthorized" }, { status: 401 });
    }
    const payload = verifyExtensionToken(token);
    if (!payload) {
      return NextResponse.json({ active: false, message: "Invalid or expired token" }, { status: 401 });
    }
    await connectDB();
    const dbUser = await User.findOne({ email: payload.email });
    if (!dbUser) {
      return NextResponse.json({ active: false, message: "User not found" }, { status: 401 });
    }
    const subscriptionEnd =
      (dbUser as { subscription_end?: Date }).subscription_end ??
      (dbUser as { SubscriptionEnd?: Date }).SubscriptionEnd;
    const active = hasActiveSubscription(subscriptionEnd);
    const endIso =
      subscriptionEnd instanceof Date
        ? subscriptionEnd.toISOString()
        : subscriptionEnd
          ? new Date(subscriptionEnd as string).toISOString()
          : undefined;
    return NextResponse.json({
      active,
      subscription_end: endIso,
      message: active ? undefined : "Subscription expired. Please purchase a new plan from our website.",
    });
  } catch (error) {
    console.error("GET /api/extension/status error:", error);
    return NextResponse.json({ active: false, message: "Server error" }, { status: 500 });
  }
}
