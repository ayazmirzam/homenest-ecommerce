"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/account", label: "Profile", exact: true },
  { href: "/account/orders", label: "Order History" },
];

export function AccountNav() {
  const pathname = usePathname();

  return (
    <div className="mb-10 flex items-center justify-between border-b border-border">
      <div className="flex gap-8">
        {TABS.map((tab) => {
          const active = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "border-b-2 pb-3 text-sm no-underline",
                active ? "border-terracotta text-terracotta" : "border-transparent text-ink"
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        className="mb-3 cursor-pointer border-none bg-transparent text-xs text-muted underline"
      >
        Sign out
      </button>
    </div>
  );
}
