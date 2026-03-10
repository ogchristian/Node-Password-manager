import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { sendVerificationEmail } from "@/lib/sendEmail";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    await connectDB();

    const existingUser = await User.findOne({ email });
    
    const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();
    const verifyCodeExpiry = new Date(Date.now() + 15 * 60 * 1000); 

    // Set a default subscription end date (e.g., 30 days from registration)
    const subscriptionEnd = new Date();
    subscriptionEnd.setDate(subscriptionEnd.getDate() + 30);

    if (existingUser) {
      if (existingUser.isVerified) {
        return NextResponse.json({ message: "Email already exists" }, { status: 400 });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      existingUser.password_hash = hashedPassword; // Updated field
      existingUser.verifyCode = verifyCode;
      existingUser.verifyCodeExpiry = verifyCodeExpiry;
      // Optionally update subscription_end here if they are re-registering
      existingUser.subscription_end = subscriptionEnd; 
      
      await existingUser.save();
    } else {
      const hashedPassword = await bcrypt.hash(password, 10);
      await User.create({
        email,
        password_hash: hashedPassword, // Updated field
        subscription_end: subscriptionEnd, // New field mapped
        verifyCode,
        verifyCodeExpiry,
        isVerified: false,
      });
    }
    console.log(`Verification code for ${email}: ${verifyCode}`);
    await sendVerificationEmail(email, verifyCode);

    return NextResponse.json({ message: "Verification code sent" }, { status: 201 });
  } catch (error) {
    // ADD THIS LINE BELOW TO LOG THE ACTUAL ERROR:
    console.error("REGISTRATION ERROR DETAILS:", error); 
    
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}