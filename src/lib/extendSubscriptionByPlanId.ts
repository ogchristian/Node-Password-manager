import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

const VALID_PLAN_IDS = ["1month", "3months", "1year"] as const;
type PlanId = (typeof VALID_PLAN_IDS)[number];

/**
 * Extend a user's subscription by plan ID. Finds user by email.
 * Returns the new subscription_end date or null if user not found / invalid plan.
 */
export async function extendSubscriptionByPlanId(
  userEmail: string,
  planId: string
): Promise<Date | null> {
  if (!VALID_PLAN_IDS.includes(planId as PlanId)) return null;
  const normalized = userEmail.trim().toLowerCase();
  if (!normalized) return null;

  await connectDB();
  let user = await User.findOne({ email: normalized });
  if (!user) user = await User.findOne({ Email: normalized });
  if (!user) return null;

  const now = new Date();
  const rawEnd =
    (user as { subscription_end?: Date }).subscription_end ??
    (user as { SubscriptionEnd?: Date }).SubscriptionEnd;
  const currentEnd = rawEnd ? new Date(rawEnd) : null;
  const newEnd =
    currentEnd && currentEnd.getTime() > now.getTime() ? new Date(currentEnd) : new Date(now);

  if (planId === "1month") newEnd.setMonth(newEnd.getMonth() + 1);
  else if (planId === "3months") newEnd.setMonth(newEnd.getMonth() + 3);
  else if (planId === "1year") newEnd.setFullYear(newEnd.getFullYear() + 1);
  else return null;

  user.subscription_end = newEnd;
  (user as { SubscriptionEnd?: Date }).SubscriptionEnd = newEnd;
  await user.save();
  return newEnd;
}
