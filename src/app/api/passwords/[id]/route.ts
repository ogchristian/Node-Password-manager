import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, getClientIdByEmail } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import { hasActiveSubscription } from "@/lib/subscription";
import User from "@/models/User";
import Password from "@/models/Password";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  await connectDB();
  const dbUser = await User.findOne({ email: user.email });
  const subscriptionEnd =
    dbUser?.subscription_end ?? (dbUser as { SubscriptionEnd?: Date })?.SubscriptionEnd;
  if (!hasActiveSubscription(subscriptionEnd)) {
    return NextResponse.json(
      { message: "Subscription required", redirect: "/plans" },
      { status: 403 }
    );
  }
  const { id } = await params;
  const clientIdParam =
    user.isAdmin && typeof req.nextUrl?.searchParams?.get("client_id") === "string"
      ? req.nextUrl.searchParams.get("client_id")
      : null;
  const clientId = await getClientIdByEmail(user.email);
  const ownershipFilter =
    user.isAdmin && clientIdParam
      ? { _id: id, client_id: clientIdParam }
      : clientId
        ? { _id: id, $or: [{ client_id: clientId }, { userEmail: user.email }] }
        : { _id: id, userEmail: user.email };
  const deleted = await Password.findOneAndDelete(ownershipFilter);
  if (!deleted) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true }, { status: 200 });
}
