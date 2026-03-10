import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb"; // Use curly braces for named import
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    const { email, code } = await req.json();
    
    await connectDB();

    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    if (user.isVerified) {
      return NextResponse.json({ message: "User is already verified" }, { status: 400 });
    }

    // Verify the code
    if (user.verifyCode !== code) {
      return NextResponse.json({ message: "Invalid verification code" }, { status: 400 });
    }
    if (user.verifyCodeExpiry && new Date() > user.verifyCodeExpiry) {
      return NextResponse.json({ message: "Verification code expired" }, { status: 400 });
    }

    user.isVerified = true;
    user.verifyCode = undefined;
    user.verifyCodeExpiry = undefined;
    await user.save(); // Essential to save the changes!

    return NextResponse.json(
      { message: "Email verified successfully!" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Verification error:", error);
    return NextResponse.json(
      { message: "Server error during verification" },
      { status: 500 }
    );
  }
}