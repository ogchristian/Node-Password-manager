"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Users } from "lucide-react";

const tabs = [
  { href: "/admin/stats", label: "Stats", icon: BarChart3 },
  { href: "/admin/users", label: "Manage Users", icon: Users },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <div className="flex gap-1">
      {tabs.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`px-4 py-3 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
              isActive
                ? "text-amber-600 dark:text-amber-400 border-amber-500 dark:border-amber-400"
                : "text-slate-600 dark:text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 border-transparent hover:border-amber-500 dark:hover:border-amber-400"
            }`}
          >
            <Icon size={18} />
            {label}
          </Link>
        );
      })}
    </div>
  );
}
