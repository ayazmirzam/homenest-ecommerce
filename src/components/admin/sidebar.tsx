"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/banners", label: "Banners" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/settings", label: "Site Settings" },
];

export function Sidebar({ userName }: { userName?: string | null }) {
  const pathname = usePathname();

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-border bg-white">
      <div className="border-b border-border px-6 py-6">
        <div className="font-serif text-xl font-semibold text-ink">HomeNest</div>
        <div className="text-xs text-muted">Admin Dashboard</div>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-4">
        {LINKS.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-sm px-3.5 py-2.5 text-sm no-underline",
                active ? "bg-cream text-terracotta" : "text-ink hover:bg-cream"
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-4">
        <div className="mb-2 truncate text-xs text-muted">{userName}</div>
        <div className="flex gap-2">
          <Link href="/" target="_blank" className="text-xs text-muted no-underline underline">
            View site ↗
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            className="cursor-pointer border-none bg-transparent text-xs text-terracotta underline"
          >
            Sign out
          </button>
        </div>
      </div>
    </aside>
  );
}
