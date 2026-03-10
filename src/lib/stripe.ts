import Stripe from "stripe";

const secret = process.env.STRIPE_SECRET_KEY;
if (!secret && process.env.NODE_ENV === "production") {
  console.warn("STRIPE_SECRET_KEY is not set; Stripe checkout will fail.");
}

export const stripe =
  typeof secret === "string" && secret.length > 0 ? new Stripe(secret) : null;

/** Plan IDs and their Stripe line item config (one-time payment). */
export const PLAN_STRIPE_CONFIG: Record<
  string,
  { name: string; amountCents: number; description?: string }
> = {
  "1month": {
    name: "GuardVault — 1 Month",
    amountCents: 400,
    description: "Full access for 1 month",
  },
  "3months": {
    name: "GuardVault — 3 Months",
    amountCents: 1000,
    description: "Full access for 3 months (Save 17%)",
  },
  "1year": {
    name: "GuardVault — 1 Year",
    amountCents: 3600,
    description: "Full access for 1 year (Save 25%)",
  },
};

export const VALID_PLAN_IDS = ["1month", "3months", "1year"] as const;
export type PlanId = (typeof VALID_PLAN_IDS)[number];
