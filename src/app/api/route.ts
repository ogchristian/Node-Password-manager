import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb"; // Use curly braces here too
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    const { email, code } = await req.json();
    await connectDB();

    const user = await User.findOne({ email });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    if (user.verificationCode !== code) {
      return NextResponse.json({ message: "Invalid code" }, { status: 400 });
    }

    // Mark as verified and save
    user.isVerified = true;
    user.verificationCode = undefined;
    await user.save(); // This is the fix that lets them log in later

    return NextResponse.json({ message: "Verified!" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}