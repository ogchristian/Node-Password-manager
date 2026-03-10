"use client";

import React, { useEffect, useState, FormEvent } from "react";
import { Plus, Loader2, Copy, Check, Trash2, KeyRound, Globe, Shuffle } from "lucide-react";

function generateStrongPassword(length = 18): string {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()-_=+";
  let out = "";
  const cryptoObj =
    typeof window !== "undefined" && window.crypto ? window.crypto : undefined;
  if (cryptoObj?.getRandomValues) {
    const array = new Uint32Array(length);
    cryptoObj.getRandomValues(array);
    for (let i = 0; i < length; i++) out += chars[array[i] % chars.length];
  } else {
    for (let i = 0; i < length; i++)
      out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function getFaviconUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const url = rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`;
    const u = new URL(url);
    const domain = u.hostname;
    return `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;
  } catch {
    return null;
  }
}

type PasswordEntry = {
  _id: string;
  client_id: string | null;
  title: string;
  url?: string;
  username?: string;
  password: string;
};

export default function PasswordsPanel() {
  const [items, setItems] = useState<PasswordEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", url: "", username: "", password: "" });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PasswordEntry | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("/api/passwords?limit=100");
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || "Failed to load");
        }
        const data = await res.json();
        setItems(data.items || []);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load passwords");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/passwords", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to save");
      }
      const created = await res.json();
      setItems((prev) => [{ ...created, password: form.password }, ...prev]);
      setForm({ title: "", url: "", username: "", password: "" });
      setIsModalOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const copyPassword = (item: PasswordEntry) => {
    navigator.clipboard.writeText(item.password);
    setCopiedId(item._id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/passwords/${deleteTarget._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setItems((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-gray-800/50 rounded-2xl border border-slate-100 dark:border-gray-700 p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 dark:bg-blue-600 text-white">
            <KeyRound className="w-4 h-4" />
          </span>
          Passwords
        </h2>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 dark:bg-blue-600 text-white px-4 py-2 text-sm font-semibold shadow-sm hover:bg-blue-600 dark:hover:bg-blue-500 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl text-sm">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-100 dark:border-gray-700 bg-white dark:bg-gray-800">
        {loading ? (
          <div className="px-4 py-8 text-center text-slate-500 dark:text-gray-400 text-sm">
            <Loader2 className="h-4 w-4 animate-spin mx-auto mb-2" /> Loading…
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-8 text-center text-slate-500 dark:text-gray-400 text-sm">
            No passwords yet. Click Add to create one.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50/80 dark:bg-gray-700/80 text-xs uppercase tracking-wide text-slate-500 dark:text-gray-400 border-b border-slate-100 dark:border-gray-600">
              <tr>
                <th className="text-left px-4 py-3 w-12" aria-label="Favicon" />
                <th className="text-left px-4 py-3">Title</th>
                <th className="text-left px-4 py-3">URL</th>
                <th className="text-left px-4 py-3">Username</th>
                <th className="text-left px-4 py-3">Password</th>
                <th className="w-20 px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const faviconUrl = getFaviconUrl(item.url);
                return (
                  <tr
                    key={item._id}
                    className="border-t border-slate-100 dark:border-gray-700 hover:bg-slate-50/60 dark:hover:bg-gray-700/60"
                  >
                    <td className="px-4 py-3 align-middle">
                      <div className="h-8 w-8 rounded-xl bg-slate-100 dark:bg-gray-700 flex items-center justify-center overflow-hidden border border-slate-200 dark:border-gray-600 shrink-0">
                        {faviconUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={faviconUrl}
                            alt=""
                            className="h-5 w-5 object-contain"
                          />
                        ) : (
                          <Globe className="h-4 w-4 text-slate-400 dark:text-gray-500" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-middle font-medium text-slate-900 dark:text-white">
                      {item.title}
                    </td>
                    <td className="px-4 py-3 align-middle text-slate-700 dark:text-gray-300 truncate max-w-[180px]" title={item.url || ""}>
                      {item.url ? (
                        <a
                          href={item.url.startsWith("http") ? item.url : `https://${item.url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 dark:text-blue-400 hover:underline truncate block"
                        >
                          {item.url}
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 align-middle text-slate-700 dark:text-gray-300">
                      {item.username || "—"}
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <span className="font-mono text-xs tracking-tight text-slate-500 dark:text-gray-400">
                        ••••••••
                      </span>
                      <button
                        type="button"
                        onClick={() => copyPassword(item)}
                        className="ml-2 inline-flex items-center justify-center rounded-full border border-slate-200 dark:border-gray-600 bg-white dark:bg-gray-700 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-600"
                      >
                        {copiedId === item._id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center justify-center rounded-full border border-slate-200 dark:border-gray-600 bg-white dark:bg-gray-700 p-2 text-slate-500 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/30 hover:border-red-200 dark:hover:border-red-800 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 dark:bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-2xl border border-slate-200 dark:border-gray-700">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Add password</h3>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">Title *</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  required
                  className="w-full rounded-xl border border-slate-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-700 px-3 py-2 text-sm outline-none focus:border-blue-500 dark:focus:border-blue-400 text-slate-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">URL</label>
                <input
                  value={form.url}
                  onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-700 px-3 py-2 text-sm outline-none focus:border-blue-500 dark:focus:border-blue-400 text-slate-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">Username</label>
                <input
                  value={form.username}
                  onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-700 px-3 py-2 text-sm outline-none focus:border-blue-500 dark:focus:border-blue-400 text-slate-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">Password *</label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    required
                    className="flex-1 rounded-xl border border-slate-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-700 px-3 py-2 text-sm outline-none focus:border-blue-500 dark:focus:border-blue-400 text-slate-900 dark:text-gray-100"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, password: generateStrongPassword() }))}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-600 transition-colors"
                    title="Generate strong password"
                  >
                    <Shuffle className="w-4 h-4" /> Generate
                  </button>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-70"
                >
                  {saving ? <Loader2 className="animate-spin w-4 h-4" /> : null}
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-200 dark:border-gray-600 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 dark:bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-2xl border border-slate-200 dark:border-gray-700">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Delete password?</h3>
            <p className="text-sm text-slate-600 dark:text-gray-400 mb-4">
              Are you sure you want to delete &quot;{deleteTarget.title}&quot;? It will be permanently removed.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-70"
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
