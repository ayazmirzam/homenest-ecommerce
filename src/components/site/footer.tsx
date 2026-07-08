import Link from "next/link";
import { prisma } from "@/lib/prisma";

export async function Footer() {
  const [settings, categories] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "main" } }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { order: "asc" }, take: 4 }),
  ]);

  return (
    <footer className="mt-20 w-full bg-ink font-sans text-cream-dark">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-10 px-6 py-16 sm:grid-cols-4 sm:px-10">
        <div className="col-span-2 sm:col-span-1">
          <div className="mb-4 flex items-center gap-2.5">
            <svg width="24" height="19" viewBox="0 0 80 56" fill="none">
              <path d="M40 10 L64 30 V47 H16 V30 Z" stroke="#f7f4ef" strokeWidth="3" strokeLinejoin="round" />
              <path d="M31 47 V33 H49 V47" stroke="#f7f4ef" strokeWidth="3" strokeLinejoin="round" />
            </svg>
            <span className="font-serif text-xl font-semibold text-cream">{settings?.siteName || "HomeNest"}</span>
          </div>
          <p className="max-w-[280px] text-sm leading-relaxed text-cream-dark/80">
            {settings?.footerText || "Thoughtful organization for a calmer home."}
          </p>
        </div>

        <div>
          <div className="mb-4 text-xs tracking-widest text-cream-dark/60 uppercase">Shop</div>
          <div className="flex flex-col gap-2.5 text-sm">
            <Link href="/shop" className="text-cream-dark no-underline hover:text-cream">All Products</Link>
            {categories.map((c) => (
              <Link key={c.id} href={`/shop?category=${c.slug}`} className="text-cream-dark no-underline hover:text-cream">
                {c.name}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-4 text-xs tracking-widest text-cream-dark/60 uppercase">Company</div>
          <div className="flex flex-col gap-2.5 text-sm">
            <Link href="/about" className="text-cream-dark no-underline hover:text-cream">About</Link>
            <Link href="/contact" className="text-cream-dark no-underline hover:text-cream">Contact</Link>
          </div>
        </div>

        <div>
          <div className="mb-4 text-xs tracking-widest text-cream-dark/60 uppercase">Help</div>
          <div className="flex flex-col gap-2.5 text-sm">
            <Link href="/contact" className="text-cream-dark no-underline hover:text-cream">Shipping &amp; Returns</Link>
            <Link href="/contact" className="text-cream-dark no-underline hover:text-cream">FAQ</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-6 py-5 text-xs text-cream-dark/60 sm:px-10">
        © {new Date().getFullYear()} {settings?.siteName || "HomeNest"}. All rights reserved.
      </div>
    </footer>
  );
}
