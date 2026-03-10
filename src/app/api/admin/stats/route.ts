import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

const now = () => new Date();

/** GET /api/admin/stats — returns user count, subscribed user count, and other stats (admin only). */
export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await connectDB();

    const userCount = await User.countDocuments();
    const subscribedCount = await User.countDocuments({
      $or: [
        { subscription_end: { $gt: now() } },
        { SubscriptionEnd: { $gt: now() } },
      ],
    });

    return NextResponse.json({
      userCount,
      subscribedCount,
    });
  } catch (error) {
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to load stats" },
      { status: 500 }
    );
  }
}
