import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { stripe, PLAN_STRIPE_CONFIG, VALID_PLAN_IDS } from "@/lib/stripe";

/** POST /api/stripe/create-checkout-session — create Stripe Checkout Session and return { url }. Body: { planId: "1month" | "3months" | "1year" } */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user?.email) {
      return NextResponse.json(
        { message: "You must be signed in to purchase a plan." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const planId = typeof body?.planId === "string" ? body.planId.trim() : "";
    if (!planId || !VALID_PLAN_IDS.includes(planId as (typeof VALID_PLAN_IDS)[number])) {
      return NextResponse.json(
        { message: "Invalid plan. Use 1month, 3months, or 1year." },
        { status: 400 }
      );
    }

    if (!stripe) {
      return NextResponse.json(
        { message: "Stripe is not configured. Set STRIPE_SECRET_KEY." },
        { status: 503 }
      );
    }

    const config = PLAN_STRIPE_CONFIG[planId];
    if (!config) {
      return NextResponse.json({ message: "Unknown plan" }, { status: 400 });
    }

    const proto = req.headers.get("x-forwarded-proto");
    const host = req.headers.get("host");
    const origin =
      req.headers.get("origin") ||
      (proto && host ? `${proto}://${host}` : null) ||
      process.env.NEXTAUTH_URL ||
      "http://localhost:3000";
    const base = origin.replace(/\/$/, "");

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      metadata: {
        userEmail: user.email,
        planId,
      },
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: config.name,
              description: config.description ?? undefined,
            },
            unit_amount: config.amountCents,
          },
          quantity: 1,
        },
      ],
      success_url: `${base}/dashboard?subscription=success`,
      cancel_url: `${base}/plans?canceled=1`,
    });

    const url = session.url;
    if (!url) {
      return NextResponse.json(
        { message: "Failed to create checkout session" },
        { status: 500 }
      );
    }

    return NextResponse.json({ url });
  } catch (error) {
    console.error("create-checkout-session error:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Failed to create checkout session",
      },
      { status: 500 }
    );
  }
}
