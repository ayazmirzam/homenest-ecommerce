"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { useCart } from "./cart-context";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header({ siteName }: { siteName: string }) {
  const pathname = usePathname();
  const { count } = useCart();
  const { data: session } = useSession();
  const isCustomer = session?.user?.role === "CUSTOMER";
  const firstName = session?.user?.name?.split(" ")[0];

  return (
    <header className="sticky top-0 z-20 w-full border-b border-border bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-5 sm:px-10">
        <Link href="/" className="flex items-center gap-2.5">
          <svg width="26" height="21" viewBox="0 0 80 56" fill="none">
            <path d="M40 10 L64 30 V47 H16 V30 Z" stroke="var(--color-terracotta)" strokeWidth="3" strokeLinejoin="round" />
            <path d="M31 47 V33 H49 V47" stroke="var(--color-terracotta)" strokeWidth="3" strokeLinejoin="round" />
          </svg>
          <span className="font-serif text-2xl font-semibold tracking-tight text-ink">{siteName}</span>
        </Link>

        <nav className="hidden items-center gap-9 sm:flex">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative pb-1 text-sm tracking-wide no-underline transition-colors",
                  active ? "text-terracotta" : "text-ink hover:text-terracotta"
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute -bottom-px left-0 right-0 h-px bg-terracotta"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-6">
          <Link
            href={isCustomer ? "/account" : "/login"}
            className="hidden text-sm no-underline text-ink hover:text-terracotta sm:inline"
          >
            {isCustomer ? `Hi, ${firstName || "Account"}` : "Sign In"}
          </Link>

          <Link href="/cart" className="relative flex items-center gap-2 text-ink no-underline">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M6 8 H18 L17 20 H7 Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M9 8 V6 A3 3 0 0 1 15 6 V8" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <span className="hidden text-sm sm:inline">Cart</span>
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20 }}
                  className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-terracotta px-1 text-[11px] text-cream"
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        </div>
      </div>
    </header>
  );
}
