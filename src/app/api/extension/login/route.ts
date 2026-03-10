import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { ensureClientId } from "@/lib/ensureClientId";
import { createExtensionToken } from "@/lib/extensionAuth";
import { hasActiveSubscription } from "@/lib/subscription";

export async function POST(req: NextRequest) {
  try {
    let body: { email?: string; password?: string };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body. Send JSON: { email: string, password: string }" },
        { status: 400 }
      );
    }
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { message: "Email and password are required. Send JSON body: { email, password }" },
        { status: 400 }
      );
    }
    const raw = body as Record<string, unknown>;
    const getStr = (key: string, trim = true) => {
      const lower = key.toLowerCase();
      const k = Object.keys(raw).find((x) => x.toLowerCase() === lower);
      const v = k != null ? raw[k] : undefined;
      if (v == null) return "";
      const s = String(v);
      return trim ? s.trim() : s;
    };
    const emailRaw = getStr("email") || (raw["email"] != null ? String(raw["email"]).trim() : "") || (raw["Email"] != null ? String(raw["Email"]).trim() : "");
    const passwordStr = getStr("password", false) || (raw["password"] != null ? String(raw["password"]) : "") || (raw["Password"] != null ? String(raw["Password"]) : "");
    const normalizedEmail = emailRaw.toLowerCase();
    if (!normalizedEmail || !passwordStr) {
      return NextResponse.json(
        {
          message: !normalizedEmail
            ? "Email is required"
            : "Password is required",
        },
        { status: 400 }
      );
    }
    await connectDB();
    // Case-insensitive email lookup so login works regardless of how the user types their email
    const emailRegex = new RegExp(
      `^${normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      "i"
    );
    let user = await User.findOne({ email: emailRegex }).select("+password_hash");
    if (!user) {
      user = await User.findOne({ Email: emailRegex }).select("+password_hash +PasswordHash");
    }
    if (!user) {
      return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });
    }
    if (!user.isVerified) {
      return NextResponse.json({ message: "Account not verified" }, { status: 403 });
    }
    const hash =
      (user as { password_hash?: string }).password_hash ??
      (user as { PasswordHash?: string }).PasswordHash;
    if (!hash) {
      return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });
    }
    const isValid = await bcrypt.compare(passwordStr, hash);
    if (!isValid) {
      return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });
    }
    // Only block login if subscription_end is set and has expired; null/undefined = allow (backwards compatibility)
    const subscriptionEnd =
      (user as { subscription_end?: Date }).subscription_end ??
      (user as { SubscriptionEnd?: Date }).SubscriptionEnd;
    if (subscriptionEnd != null && !hasActiveSubscription(subscriptionEnd)) {
      return NextResponse.json(
        {
          message: "Subscription expired. Please purchase a new plan from our website.",
          code: "SUBSCRIPTION_EXPIRED",
        },
        { status: 403 }
      );
    }
    const withClientId = await ensureClientId(user);
    const adminEmails = process.env.ADMIN_EMAILS
      ? process.env.ADMIN_EMAILS.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)
      : [];
    const isAdmin = withClientId.isAdmin === true || adminEmails.includes(normalizedEmail);
    const token = createExtensionToken({
      email: withClientId.email ?? normalizedEmail,
      client_id: withClientId.client_id!,
      name: withClientId.name ?? withClientId.email ?? normalizedEmail,
      isAdmin,
    });
    return NextResponse.json({
      token,
      user: {
        email: withClientId.email,
        name: withClientId.name,
        client_id: withClientId.client_id,
        isAdmin,
      },
    });
  } catch (error) {
    console.error("Extension login error:", error);
    return NextResponse.json({ message: "Login failed" }, { status: 500 });
  }
}
