import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import {
  Fingerprint,
  CheckCircle2,
  Calendar,
  Zap,
  Shield,
  ShieldCheck,
  Settings,
} from "lucide-react";
import LogoutButton from "@/app/dashboard/LogoutButton";
import PurchaseButton from "@/app/plans/PurchaseButton";

const PLANS = [
  {
    id: "1month",
    name: "1 Month",
    duration: "1 month",
    price: 4,
    period: "month",
    totalLabel: "$4 total",
    description: "Perfect to try GuardVault with full access.",
    features: [
      "Unlimited passwords & notes",
      "Desktop app + extension API",
      "End-to-end encryption",
      "1 device",
    ],
    cta: "Get 1 month",
    recommended: false,
  },
  {
    id: "3months",
    name: "3 Months",
    duration: "3 months",
    price: 10,
    period: "3 months",
    totalLabel: "$10 total · Save 17%",
    description: "Best value for short-term projects.",
    features: [
      "Everything in 1 month",
      "Priority support",
      "3 months access",
      "All devices",
    ],
    cta: "Get 3 months",
    recommended: true,
  },
  {
    id: "1year",
    name: "1 Year",
    duration: "1 year",
    price: 36,
    period: "year",
    totalLabel: "$36 total · Save 25%",
    description: "Maximum savings for long-term use.",
    features: [
      "Everything in 3 months",
      "Full year of access",
      "Early access to new features",
      "All devices",
    ],
    cta: "Get 1 year",
    recommended: false,
  },
];

type PlansPageProps = {
  searchParams?: Promise<{ expired?: string; canceled?: string }> | { expired?: string; canceled?: string };
};

export default async function PlansPage(props: PlansPageProps) {
  const searchParams = typeof props.searchParams?.then === "function"
    ? await props.searchParams
    : (props.searchParams ?? {});
  const isExpired = searchParams.expired === "1";
  const isCanceled = searchParams.canceled === "1";

  const session = await getServerSession(authOptions);
  let isAdmin = false;
  if (session?.user?.email) {
    await connectDB();
    const email = session.user.email.trim().toLowerCase();
    const dbUser = await User.findOne(
      { $or: [{ email }, { Email: email }] }
    ).lean();
    const dbIsAdmin = dbUser && (dbUser as { isAdmin?: boolean }).isAdmin === true;
    const adminEmails = process.env.ADMIN_EMAILS
      ? process.env.ADMIN_EMAILS.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)
      : [];
    isAdmin = (session.user as { isAdmin?: boolean }).isAdmin === true || dbIsAdmin || adminEmails.includes(email);
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 text-slate-900 dark:text-gray-100 font-sans selection:bg-blue-200">
      {/* Nav: when logged in show Admin (if admin), Settings, Sign out; else Home + Sign In */}
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-8 py-4 flex justify-between items-center shadow-sm">
        <Link href="/" className="flex items-center space-x-3">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <Fingerprint className="text-white" size={20} />
          </div>
          <span className="font-bold text-xl tracking-tight">Vault2026</span>
        </Link>
        <div className="flex items-center space-x-4">
          {session ? (
            <>
              <Link
                href="/"
                className="text-sm font-bold text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors px-4 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-gray-700"
              >
                Home
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 text-sm font-bold hover:bg-amber-200 dark:hover:bg-amber-800/50 transition-colors"
                >
                  <ShieldCheck size={16} /> Admin
                </Link>
              )}
              <Link
                href="/settings"
                className="text-sm font-bold text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors px-4 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-gray-700 flex items-center gap-2"
              >
                <Settings size={18} /> Settings
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/"
                className="text-sm font-bold text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors px-4 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-gray-700"
              >
                Home
              </Link>
              <Link
                href="/login"
                className="px-5 py-2 bg-blue-600 text-white rounded-full text-sm font-semibold hover:bg-blue-500 transition shadow-lg"
              >
                Sign In
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Expired subscription banner */}
      {isExpired && (
        <div className="max-w-4xl mx-auto mt-4 px-4 rounded-xl bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 px-6 py-4 text-center">
          <p className="text-amber-800 dark:text-amber-200 font-semibold">
            Your subscription has expired. Please choose a plan below to continue using GuardVault.
          </p>
        </div>
      )}

      {/* Checkout canceled banner */}
      {isCanceled && (
        <div className="max-w-4xl mx-auto mt-4 px-4 rounded-xl bg-slate-100 dark:bg-gray-800 border border-slate-200 dark:border-gray-600 px-6 py-4 text-center">
          <p className="text-slate-700 dark:text-gray-300 font-semibold">
            Checkout was canceled. You can choose a plan below when you’re ready.
          </p>
        </div>
      )}

      {/* Hero */}
      <header className="pt-16 pb-12 px-8 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white mb-4">
            Choose your plan
          </h1>
          <p className="text-lg text-slate-600 dark:text-gray-400 font-medium">
            Full access to GuardVault: desktop app, extension API, and encrypted
            vault. No hidden fees.
          </p>
        </div>
      </header>

      {/* Plans grid */}
      <section className="pb-24 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative p-8 rounded-[2rem] border flex flex-col transition-all duration-300 ${
                plan.recommended
                  ? "border-blue-500 bg-white dark:bg-gray-800 shadow-xl shadow-blue-100 dark:shadow-blue-900/20 scale-[1.02] md:scale-105"
                  : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm hover:border-blue-300 dark:hover:border-blue-600"
              }`}
            >
              {plan.recommended && (
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-blue-600 text-white text-xs font-black uppercase tracking-widest rounded-full shadow-lg">
                  Best value
                </span>
              )}
              <div className="flex items-center gap-2 mb-4">
                {plan.duration === "1 year" ? (
                  <Zap className="text-amber-500" size={20} />
                ) : plan.duration === "3 months" ? (
                  <Calendar className="text-blue-500" size={20} />
                ) : (
                  <Shield className="text-slate-500" size={20} />
                )}
                <h2 className="text-lg font-bold text-slate-700 dark:text-gray-300">
                  {plan.name}
                </h2>
              </div>
              <p className="text-sm text-slate-500 dark:text-gray-400 mb-6 min-h-[2.5rem]">
                {plan.description}
              </p>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-4xl font-black text-slate-900 dark:text-white">
                  ${plan.price}
                </span>
                <span className="text-slate-500 dark:text-gray-400 font-medium">
                  / {plan.period}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-500 dark:text-gray-400 mb-8">
                {plan.totalLabel}
              </p>
              <ul className="space-y-4 mb-10 flex-1">
                {plan.features.map((f, i) => (
                  <li
                    key={i}
                    className="flex items-center text-sm text-slate-700 dark:text-gray-300 font-medium"
                  >
                    <CheckCircle2
                      size={18}
                      className="text-blue-500 mr-3 shrink-0"
                    />{" "}
                    {f}
                  </li>
                ))}
              </ul>
              <PurchaseButton
                planId={plan.id as "1month" | "3months" | "1year"}
                cta={plan.cta}
                recommended={plan.recommended}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Footer note */}
      <footer className="py-12 px-8 border-t border-gray-200 dark:border-gray-700 text-center">
        <p className="text-sm text-slate-500 dark:text-gray-400 font-medium">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </footer>
    </div>
  );
}
