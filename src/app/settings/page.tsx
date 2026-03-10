"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Fingerprint, Loader2, Mail, Lock, KeyRound, ShieldCheck } from "lucide-react";
import { useTheme } from "@/app/ThemeProvider";

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { darkMode, setDarkMode } = useTheme();

  const [pwCurrent, setPwCurrent] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  const [newEmail, setNewEmail] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [emailStep, setEmailStep] = useState<"enter" | "verify">("enter");
  const [emailSuccess, setEmailSuccess] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError("");
    setPwSuccess("");
    setPwLoading(true);
    try {
      const res = await fetch("/api/settings/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: pwCurrent, newPassword: pwNew }),
      });
      const data = await res.json();
      if (res.ok) {
        setPwSuccess(data.message || "Password updated.");
        setPwCurrent("");
        setPwNew("");
      } else {
        setPwError(data.message || "Failed to update password");
      }
    } catch {
      setPwError("Something went wrong");
    } finally {
      setPwLoading(false);
    }
  };

  const handleSendEmailOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");
    setEmailSuccess("");
    setEmailLoading(true);
    try {
      const res = await fetch("/api/settings/send-email-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newEmail: newEmail.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setEmailStep("verify");
        setEmailSuccess("Code sent to your new email.");
      } else {
        setEmailError(data.message || "Failed to send code");
      }
    } catch {
      setEmailError("Something went wrong");
    } finally {
      setEmailLoading(false);
    }
  };

  const handleConfirmEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");
    setEmailSuccess("");
    setEmailLoading(true);
    try {
      const res = await fetch("/api/settings/confirm-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: emailCode }),
      });
      const data = await res.json();
      if (res.ok) {
        setEmailSuccess(data.message || "Email updated. Sign in again with your new email.");
        setEmailStep("enter");
        setNewEmail("");
        setEmailCode("");
        setTimeout(() => router.push("/login"), 2000);
      } else {
        setEmailError(data.message || "Invalid code");
      }
    } catch {
      setEmailError("Something went wrong");
    } finally {
      setEmailLoading(false);
    }
  };

  if (status === "loading" || !session) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex items-center justify-center">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans">
      <nav className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-8 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <Fingerprint className="text-white" size={20} />
          </div>
          <span className="font-bold text-xl tracking-tight">Vault2026</span>
        </div>
        <div className="flex items-center gap-4">
          {(session.user as { isAdmin?: boolean })?.isAdmin === true && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 text-sm font-bold hover:bg-amber-200 dark:hover:bg-amber-800/50 transition-colors"
            >
              <ShieldCheck size={16} /> Admin
            </Link>
          )}
          <Link
            href="/dashboard"
            className="text-sm font-bold text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-2"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-8 py-12">
        <h1 className="text-3xl font-black mb-8">Settings</h1>

        <div className="space-y-10">
          {/* Dark mode */}
          <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
            <h2 className="text-lg font-bold mb-4">Appearance</h2>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={darkMode}
                onChange={(e) => setDarkMode(e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="font-medium">Dark mode</span>
            </label>
            <p className="mt-2 text-sm text-slate-500 dark:text-gray-400">Toggle dark theme. Default is off.</p>
          </section>

          {/* Change password */}
          <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Lock size={20} /> Change password
            </h2>
            {pwSuccess && (
              <p className="mb-4 p-3 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded-xl text-sm font-medium">
                {pwSuccess}
              </p>
            )}
            {pwError && (
              <p className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 rounded-xl text-sm font-medium">
                {pwError}
              </p>
            )}
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label htmlFor="current-pw" className="block text-sm font-bold mb-2">Current password</label>
                <input
                  id="current-pw"
                  type="password"
                  value={pwCurrent}
                  onChange={(e) => setPwCurrent(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-700 py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label htmlFor="new-pw" className="block text-sm font-bold mb-2">New password</label>
                <input
                  id="new-pw"
                  type="password"
                  value={pwNew}
                  onChange={(e) => setPwNew(e.target.value)}
                  required
                  minLength={8}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-700 py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                disabled={pwLoading}
                className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 disabled:opacity-70 flex items-center gap-2"
              >
                {pwLoading ? <Loader2 className="animate-spin" size={18} /> : null}
                Update password
              </button>
            </form>
          </section>

          {/* Update email */}
          <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Mail size={20} /> Update email
            </h2>
            <p className="text-sm text-slate-500 dark:text-gray-400 mb-4">
              We’ll send a verification code to your new email. You must confirm with that code to change your email.
            </p>
            {emailSuccess && (
              <p className="mb-4 p-3 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded-xl text-sm font-medium">
                {emailSuccess}
              </p>
            )}
            {emailError && (
              <p className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 rounded-xl text-sm font-medium">
                {emailError}
              </p>
            )}
            {emailStep === "enter" ? (
              <form onSubmit={handleSendEmailOtp} className="space-y-4">
                <div>
                  <label htmlFor="new-email" className="block text-sm font-bold mb-2">New email address</label>
                  <input
                    id="new-email"
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-700 py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  type="submit"
                  disabled={emailLoading}
                  className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 disabled:opacity-70 flex items-center gap-2"
                >
                  {emailLoading ? <Loader2 className="animate-spin" size={18} /> : null}
                  Send verification code
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirmEmail} className="space-y-4">
                <div>
                  <label htmlFor="email-otp" className="block text-sm font-bold mb-2 flex items-center gap-2">
                    <KeyRound size={18} /> Enter 6-digit code sent to {newEmail}
                  </label>
                  <input
                    id="email-otp"
                    type="text"
                    maxLength={6}
                    value={emailCode}
                    onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, ""))}
                    required
                    placeholder="000000"
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-700 py-2.5 px-4 text-center tracking-widest font-mono text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={emailLoading || emailCode.length !== 6}
                    className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 disabled:opacity-70 flex items-center gap-2"
                  >
                    {emailLoading ? <Loader2 className="animate-spin" size={18} /> : null}
                    Confirm new email
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEmailStep("enter"); setEmailCode(""); setEmailError(""); }}
                    className="px-6 py-2.5 border border-gray-300 dark:border-gray-600 font-bold rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
