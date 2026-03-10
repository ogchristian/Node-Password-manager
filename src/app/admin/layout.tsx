import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import AdminNav from "./AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  await connectDB();
  const email = session.user?.email?.trim()?.toLowerCase();
  const dbUser = await User.findOne(
    email ? { $or: [{ email }, { Email: email }] } : {}
  ).lean();
  const sessionIsAdmin = (session.user as { isAdmin?: boolean })?.isAdmin === true;
  const dbIsAdmin = dbUser && (dbUser as { isAdmin?: boolean }).isAdmin === true;
  const adminEmails = process.env.ADMIN_EMAILS
    ? process.env.ADMIN_EMAILS.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)
    : [];
  const emailIsAdmin = !!email && adminEmails.includes(email);
  const isAdmin = sessionIsAdmin || dbIsAdmin || emailIsAdmin;

  if (!isAdmin) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 text-slate-900 dark:text-gray-100 font-sans">
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-8 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="bg-amber-500 p-1.5 rounded-lg">
            <ShieldCheck className="text-white" size={20} />
          </div>
          <span className="font-bold text-xl tracking-tight">Admin</span>
        </div>
        <Link
          href="/dashboard"
          className="text-sm font-bold text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-2"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </nav>

      <div className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-8">
        <AdminNav />
      </div>

      <main className="max-w-5xl mx-auto px-8 py-12">{children}</main>
    </div>
  );
}
