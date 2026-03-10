"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

type PlanId = "1month" | "3months" | "1year";

type Props = {
  planId: PlanId;
  cta: string;
  recommended?: boolean;
};

export default function PurchaseButton({ planId, cta, recommended }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePurchase() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401) {
          router.push("/login?callbackUrl=" + encodeURIComponent("/plans"));
          return;
        }
        setError(data.message || "Something went wrong");
        return;
      }

      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setError("No checkout URL returned");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={handlePurchase}
        disabled={loading}
        className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${
          recommended
            ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md"
            : "bg-slate-100 dark:bg-gray-700 hover:bg-slate-200 dark:hover:bg-gray-600 text-slate-900 dark:text-white"
        }`}
      >
        {loading ? "Redirecting to Stripe…" : cta}
        {!loading && <ArrowRight size={18} />}
      </button>
      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400 font-medium">{error}</p>
      )}
    </div>
  );
}
