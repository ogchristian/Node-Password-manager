import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/requireAdmin";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

/** POST /api/admin/strip-subscription — set user's subscription_end to now so they expire (admin only). Body: { userId: string } */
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

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json({ message: "Invalid userId" }, { status: 400 });
    }

    const target = await User.findById(userId);
    if (!target) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const now = new Date();
    target.subscription_end = now;
    await target.save();

    return NextResponse.json(
      {
        message: "Subscription stripped; user expires now",
        subscription_end: now.toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/admin/strip-subscription error:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to strip subscription" },
      { status: 500 }
    );
  }
}
