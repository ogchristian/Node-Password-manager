"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Loader2, Users, Calendar, Search, Trash2 } from "lucide-react";

type UserEntry = {
  _id: string;
  email: string | null;
  name: string | null;
  subscription_end: string | null;
  isVerified: boolean;
  createdAt: string | null;
};

const DURATION_LABELS: Record<"1month" | "3months" | "1year", string> = {
  "1month": "1 month",
  "3months": "3 months",
  "1year": "1 year",
};

export default function AdminUsersPanel() {
  const [users, setUsers] = useState<UserEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [actingId, setActingId] = useState<string | null>(null);
  const [actingAction, setActingAction] = useState<"extend" | "strip" | "delete" | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams({ limit: "50" });
      if (search.trim()) params.set("search", search.trim());
      const res = await fetch(`/api/admin/users?${params}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to load users");
      }
      const data = await res.json();
      setUsers(data.users || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExtend = async (userId: string, duration: "1month" | "3months" | "1year") => {
    const label = DURATION_LABELS[duration];
    if (!window.confirm(`Are you sure you want to add ${label} to this user's subscription?`)) {
      return;
    }
    setActingId(userId);
    setActingAction("extend");
    setError(null);
    setSuccessMessage(null);
    try {
      const res = await fetch("/api/admin/extend-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, duration }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Failed to extend");
      }
      await load();
      const newEnd = data.subscription_end;
      const formatted = newEnd
        ? new Date(newEnd).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
        : "—";
      setSuccessMessage(`Updated successfully. New subscription end: ${formatted}`);
      setTimeout(() => setSuccessMessage(null), 6000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to extend subscription");
    } finally {
      setActingId(null);
      setActingAction(null);
    }
  };

  const handleStrip = async (userId: string) => {
    setActingId(userId);
    setActingAction("strip");
    setError(null);
    try {
      const res = await fetch("/api/admin/strip-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to strip");
      }
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to strip subscription");
    } finally {
      setActingId(null);
      setActingAction(null);
    }
  };

  const handleDelete = async (user: UserEntry) => {
    const label = user.email || user.name || user._id;
    if (
      !window.confirm(
        `Are you sure you want to delete this user? This will permanently remove ${label} and all their passwords and notes. This cannot be undone.`
      )
    ) {
      return;
    }
    setActingId(user._id);
    setActingAction("delete");
    setError(null);
    setSuccessMessage(null);
    try {
      const res = await fetch("/api/admin/delete-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user._id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Failed to delete user");
      }
      await load();
      setSuccessMessage(`User deleted: ${data.deletedEmail ?? label}`);
      setTimeout(() => setSuccessMessage(null), 6000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete user");
    } finally {
      setActingId(null);
      setActingAction(null);
    }
  };

  const formatDate = (iso: string | null) => {
    if (!iso) return "—";
    const d = new Date(iso);
    const now = Date.now();
    if (d.getTime() <= now) return <span className="text-red-600 dark:text-red-400">{d.toLocaleDateString()} (expired)</span>;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <div className="bg-slate-50 dark:bg-gray-800/50 rounded-2xl border border-slate-100 dark:border-gray-700 p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-white">
            <Users className="w-4 h-4" />
          </span>
          Users
        </h2>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search by email or name…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && setSearch(searchInput)}
              className="w-full sm:w-64 pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-slate-900 dark:text-gray-100 text-sm outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-amber-400 focus:border-transparent"
            />
          </div>
          <button
            type="button"
            onClick={() => setSearch(searchInput)}
            className="rounded-xl bg-slate-900 dark:bg-amber-600 text-white px-4 py-2 text-sm font-semibold hover:bg-slate-800 dark:hover:bg-amber-500 transition-colors"
          >
            Search
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl text-sm">
          <p className="font-semibold">{error}</p>
          {error === "Forbidden" && (
            <p className="mt-2 text-red-600 dark:text-red-400">
              Make sure your account is an admin (set in DB or ADMIN_EMAILS) and you are signed in. Try signing out and back in.
            </p>
          )}
        </div>
      )}

      {successMessage && (
        <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-200 rounded-xl text-sm font-medium">
          {successMessage}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-100 dark:border-gray-700 bg-white dark:bg-gray-800">
        {loading ? (
          <div className="px-4 py-8 text-center text-slate-500 dark:text-gray-400 text-sm">
            <Loader2 className="h-4 w-4 animate-spin mx-auto mb-2" /> Loading users…
          </div>
        ) : error ? (
          <div className="px-4 py-8 text-center text-slate-500 dark:text-gray-400 text-sm">
            Fix the error above, then use Search to load users.
          </div>
        ) : users.length === 0 ? (
          <div className="px-4 py-8 text-center text-slate-500 dark:text-gray-400 text-sm">
            {search ? "No users match your search." : "No users yet. Run a search or leave search empty to list all."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/80 dark:bg-gray-700/80 text-xs uppercase tracking-wide text-slate-500 dark:text-gray-400 border-b border-slate-100 dark:border-gray-600">
                <tr>
                  <th className="text-left px-4 py-3">Email</th>
                  <th className="text-left px-4 py-3">Name</th>
                  <th className="text-left px-4 py-3">Subscription ends</th>
                  <th className="text-left px-4 py-3">Verified</th>
                  <th className="text-left px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const busy = actingId === u._id;
                  return (
                    <tr
                      key={u._id}
                      className="border-t border-slate-100 dark:border-gray-700 hover:bg-slate-50/60 dark:hover:bg-gray-700/60"
                    >
                      <td className="px-4 py-3 align-middle font-medium text-slate-900 dark:text-white">
                        {u.email || "—"}
                      </td>
                      <td className="px-4 py-3 align-middle text-slate-700 dark:text-gray-300">
                        {u.name || "—"}
                      </td>
                      <td className="px-4 py-3 align-middle text-slate-700 dark:text-gray-300 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-slate-400 dark:text-gray-500 shrink-0" />
                        {formatDate(u.subscription_end)}
                      </td>
                      <td className="px-4 py-3 align-middle">
                        {u.isVerified ? (
                          <span className="text-green-600 dark:text-green-400 font-medium">Yes</span>
                        ) : (
                          <span className="text-slate-400 dark:text-gray-500">No</span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <div className="flex flex-col sm:flex-row flex-wrap gap-2">
                          <div className="flex items-center gap-1.5" title="Add time to subscription">
                            <span className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-gray-500 hidden sm:inline">Add:</span>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleExtend(u._id, "1month")}
                              className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-gray-600 bg-white dark:bg-gray-700 min-w-[3rem] px-2 py-1.5 text-xs font-semibold text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-600 disabled:opacity-50"
                            >
                              +1 mo
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleExtend(u._id, "3months")}
                              className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-gray-600 bg-white dark:bg-gray-700 min-w-[3rem] px-2 py-1.5 text-xs font-semibold text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-600 disabled:opacity-50"
                            >
                              +3 mo
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleExtend(u._id, "1year")}
                              className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-gray-600 bg-white dark:bg-gray-700 min-w-[3rem] px-2 py-1.5 text-xs font-semibold text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-600 disabled:opacity-50"
                            >
                              +1 yr
                            </button>
                          </div>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleStrip(u._id)}
                            title="Set subscription to expire now"
                            className="inline-flex items-center justify-center rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 min-w-[3rem] px-2 py-1.5 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/30 disabled:opacity-50"
                          >
                            {busy && actingAction === "strip" ? <Loader2 className="w-3 h-3 animate-spin" /> : "Strip"}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDelete(u)}
                            title="Permanently delete user and all their data"
                            className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-300 dark:border-red-700 bg-red-100 dark:bg-red-900/30 min-w-[3rem] px-2 py-1.5 text-xs font-semibold text-red-800 dark:text-red-200 hover:bg-red-200 dark:hover:bg-red-900/50 disabled:opacity-50"
                          >
                            {busy && actingAction === "delete" ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Trash2 className="w-3.5 h-3.5" /> Delete</>}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
