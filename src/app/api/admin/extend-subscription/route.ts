import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/requireAdmin";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

/** POST /api/admin/extend-subscription — add time to a user's subscription (admin only). Body: { userId: string, duration: "1month" | "3months" | "1year" } */
export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { userId, duration } = await req.json();
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ message: "userId is required" }, { status: 400 });
    }
    const validDurations = ["1month", "3months", "1year"];
    if (!validDurations.includes(duration)) {
      return NextResponse.json(
        { message: "duration must be one of: 1month, 3months, 1year" },
        { status: 400 }
      );
    }

    await connectDB();

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json({ message: "Invalid userId" }, { status: 400 });
    }

    const target = await User.findById(userId);
    if (!target) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const now = new Date();
    const rawEnd =
      (target as { subscription_end?: Date }).subscription_end ??
      (target as { SubscriptionEnd?: Date }).SubscriptionEnd;
    const currentEnd = rawEnd ? new Date(rawEnd) : null;
    const newEnd =
      currentEnd && currentEnd.getTime() > now.getTime()
        ? new Date(currentEnd)
        : new Date(now);

    if (duration === "1month") newEnd.setMonth(newEnd.getMonth() + 1);
    else if (duration === "3months") newEnd.setMonth(newEnd.getMonth() + 3);
    else if (duration === "1year") newEnd.setFullYear(newEnd.getFullYear() + 1);

    target.subscription_end = newEnd;
    await target.save();

    return NextResponse.json(
      {
        message: "Subscription extended",
        subscription_end: newEnd.toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/admin/extend-subscription error:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to extend subscription" },
      { status: 500 }
    );
  }
}
