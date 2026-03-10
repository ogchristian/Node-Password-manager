import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { sendEmailChangeVerification } from "@/lib/sendEmail";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { newEmail } = await req.json();
    if (!newEmail || typeof newEmail !== "string") {
      return NextResponse.json(
        { message: "New email is required" },
        { status: 400 }
      );
    }

    const trimmed = newEmail.trim().toLowerCase();
    if (trimmed === session.user.email) {
      return NextResponse.json(
        { message: "New email is the same as current email" },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await User.findOne({ email: trimmed });
    if (existing) {
      return NextResponse.json(
        { message: "That email is already in use" },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    user.pendingNewEmail = trimmed;
    user.emailChangeVerifyCode = code;
    user.emailChangeVerifyCodeExpiry = expiry;
    await user.save();

    await sendEmailChangeVerification(trimmed, code);
    console.log(`Email change OTP for ${trimmed}: ${code}`);

    return NextResponse.json(
      { message: "Verification code sent to your new email" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Send email OTP error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
