import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { code } = await req.json();
    if (!code || typeof code !== "string") {
      return NextResponse.json(
        { message: "Verification code is required" },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    if (!user.pendingNewEmail || !user.emailChangeVerifyCode || !user.emailChangeVerifyCodeExpiry) {
      return NextResponse.json(
        { message: "No pending email change. Request a new code." },
        { status: 400 }
      );
    }

    if (new Date() > user.emailChangeVerifyCodeExpiry) {
      user.pendingNewEmail = undefined;
      user.emailChangeVerifyCode = undefined;
      user.emailChangeVerifyCodeExpiry = undefined;
      await user.save();
      return NextResponse.json(
        { message: "Verification code has expired. Request a new one." },
        { status: 400 }
      );
    }

    if (user.emailChangeVerifyCode !== code.trim()) {
      return NextResponse.json(
        { message: "Invalid verification code" },
        { status: 400 }
      );
    }

    user.email = user.pendingNewEmail;
    user.pendingNewEmail = undefined;
    user.emailChangeVerifyCode = undefined;
    user.emailChangeVerifyCodeExpiry = undefined;
    await user.save();

    return NextResponse.json(
      { message: "Email updated successfully. Please sign in again with your new email." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Confirm email error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
