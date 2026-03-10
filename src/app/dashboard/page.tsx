import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Fingerprint, Calendar, Settings, ShieldCheck } from "lucide-react";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { hasActiveSubscription } from "@/lib/subscription";
import LogoutButton from "./LogoutButton";
import DashboardTabs from "./DashboardTabs";
import { CheckCircle2 } from "lucide-react";

type PageProps = { searchParams?: Promise<{ subscription?: string }> | { subscription?: string } };

export default async function DashboardPage(props: PageProps) {
  const session = await getServerSession(authOptions);
  const searchParams = typeof props.searchParams?.then === "function"
    ? await props.searchParams
    : (props.searchParams ?? {});
  const subscriptionSuccess = searchParams.subscription === "success";

  if (!session) {
    redirect("/login");
  }

  await connectDB();
  const email = session.user?.email?.trim()?.toLowerCase();
  const dbUser = await User.findOne(
    email ? { $or: [{ email }, { Email: email }] } : {}
  ).lean();
  const subscriptionEnd = dbUser?.subscription_end ?? (dbUser as { SubscriptionEnd?: Date })?.SubscriptionEnd;
  if (!hasActiveSubscription(subscriptionEnd)) {
    redirect("/plans?expired=1");
  }

  const sessionIsAdmin = (session.user as { isAdmin?: boolean })?.isAdmin === true;
  const dbIsAdmin = dbUser && (dbUser as { isAdmin?: boolean }).isAdmin === true;
  const adminEmails = process.env.ADMIN_EMAILS
    ? process.env.ADMIN_EMAILS.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)
    : [];
  const emailIsAdmin = !!email && adminEmails.includes(email);
  const isAdmin = sessionIsAdmin || dbIsAdmin || emailIsAdmin;

  const expiryDate = subscriptionEnd;
  const formattedDate = expiryDate
    ? new Date(expiryDate).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "No active subscription";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 text-slate-900 dark:text-gray-100 font-sans">
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-8 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <Fingerprint className="text-white" size={20} />
          </div>
          <span className="font-bold text-xl tracking-tight">Vault2026</span>
        </div>
        <div className="flex items-center space-x-6">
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
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-8 py-12">
        {subscriptionSuccess && (
          <div className="mb-6 rounded-2xl bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 px-6 py-4 flex items-center gap-3">
            <CheckCircle2 className="text-green-600 dark:text-green-400 shrink-0" size={24} />
            <p className="text-green-800 dark:text-green-200 font-semibold">
              Thank you for your purchase! Your subscription has been updated.
            </p>
          </div>
        )}
        <div className="bg-white dark:bg-gray-800 rounded-[2rem] border border-gray-200 dark:border-gray-700 p-10 shadow-xl shadow-blue-900/5 dark:shadow-black/20">
          <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
            <div>
              <h1 className="text-3xl font-black mb-2">
                Welcome, {session.user?.name || "Developer"}
              </h1>
              <p className="text-slate-500 dark:text-gray-400 font-medium">{session.user?.email}</p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 p-4 rounded-2xl flex items-center gap-4">
              <div className="bg-white dark:bg-gray-800 p-2 rounded-xl shadow-sm">
                <Calendar className="text-blue-600 dark:text-blue-400" size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 dark:text-blue-300">
                  Subscription End
                </p>
                <p className="text-sm font-bold text-blue-900 dark:text-blue-100">{formattedDate}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-100 dark:border-gray-700 pt-6">
            <DashboardTabs />
          </div>
        </div>
      </main>
    </div>
  );
}