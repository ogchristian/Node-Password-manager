import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { extendSubscriptionByPlanId } from "@/lib/extendSubscriptionByPlanId";

/**
 * POST /api/stripe/webhook — Stripe webhook.
 * When a customer completes checkout (checkout.session.completed), we add time to their
 * subscription based on the plan (1month → +1 month, 3months → +3 months, 1year → +1 year).
 * Set STRIPE_WEBHOOK_SECRET in env and register this URL in Stripe Dashboard → Developers → Webhooks.
 */
export async function POST(req: NextRequest) {
  if (!stripe) {
    return NextResponse.json(
      { message: "Stripe not configured" },
      { status: 503 }
    );
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET is not set");
    return NextResponse.json(
      { message: "Webhook secret not configured" },
      { status: 500 }
    );
  }

  const rawBody = await req.text();
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ message: "Missing stripe-signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err);
    return NextResponse.json(
      { message: "Invalid signature" },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userEmail = session.metadata?.userEmail;
    const planId = session.metadata?.planId;
    if (userEmail && planId) {
      try {
        const newEnd = await extendSubscriptionByPlanId(userEmail, planId);
        if (newEnd) {
          console.log(
            `Stripe webhook: extended subscription for ${userEmail}, plan ${planId}, until ${newEnd.toISOString()}`
          );
        } else {
          console.warn(
            `Stripe webhook: could not extend subscription for ${userEmail}, plan ${planId}`
          );
        }
      } catch (err) {
        console.error("Stripe webhook: extendSubscriptionByPlanId error:", err);
        return NextResponse.json(
          { message: "Failed to extend subscription" },
          { status: 500 }
        );
      }
    } else {
      console.warn("Stripe webhook: checkout.session.completed missing metadata userEmail or planId");
    }
  }

  return NextResponse.json({ received: true });
}
