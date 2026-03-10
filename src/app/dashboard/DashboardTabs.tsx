"use client";

import { useState } from "react";
import { KeyRound, FileText, Settings } from "lucide-react";
import Link from "next/link";
import PasswordsPanel from "./PasswordsPanel";
import NotesPanel from "./NotesPanel";

type TabId = "passwords" | "notes" | "settings";

export default function DashboardTabs() {
  const [activeTab, setActiveTab] = useState<TabId>("passwords");

  const buttonClasses = (tab: TabId) =>
    [
      "inline-flex items-center gap-2 rounded-full px-4 py-2 border text-sm font-medium",
      activeTab === tab
        ? "bg-slate-900 text-white border-slate-900 shadow-sm"
        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50",
    ].join(" ");

  return (
    <div>
      <nav className="flex flex-wrap gap-3 text-sm font-medium text-slate-600">
        <button
          type="button"
          onClick={() => setActiveTab("passwords")}
          className={buttonClasses("passwords")}
        >
          <KeyRound className="w-4 h-4" />
          <span>Passwords</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("notes")}
          className={buttonClasses("notes")}
        >
          <FileText className="w-4 h-4" />
          <span>Secure notes</span>
        </button>
        <Link
          href="/settings"
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium"
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </Link>
      </nav>

      <div className="mt-6">
        {activeTab === "passwords" && (
          <div className="flex-1">
            <PasswordsPanel />
          </div>
        )}
        {activeTab === "notes" && (
          <div className="flex-1">
            <NotesPanel />
          </div>
        )}
        {activeTab === "settings" && (
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6 text-sm text-slate-500">
            <Link href="/settings" className="font-bold text-blue-600 hover:underline">
              Open full Settings page →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
