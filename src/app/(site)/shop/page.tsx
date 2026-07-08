import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/site/product-card";
import { AnimatedSection } from "@/components/site/animated-section";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse HomeNest storage and organization products by category.",
};

const PAGE_SIZE = 12;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}) {
  const { category, q, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam || 1));

  const where: Record<string, unknown> = { isActive: true };
  if (category) where.category = { slug: category };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  const [categories, products, total, activeCategory] = await Promise.all([
    prisma.category.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
    category ? prisma.category.findUnique({ where: { slug: category } }) : null,
  ]);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-6xl px-6 py-14 sm:px-10">
      <div className="grid gap-12 lg:grid-cols-[220px_1fr]">
        <aside>
          <div className="mb-6 font-serif text-2xl font-semibold">Shop All</div>
          <div className="mb-3.5 text-xs tracking-widest text-muted uppercase">Category</div>
          <div className="flex flex-col gap-0.5">
            <Link
              href="/shop"
              className={cn("py-2 text-sm no-underline", !category ? "text-terracotta" : "text-ink")}
            >
              All Products
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/shop?category=${c.slug}`}
                className={cn("py-2 text-sm no-underline", category === c.slug ? "text-terracotta" : "text-ink")}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </aside>

        <div>
          <div className="mb-7 text-sm text-muted">
            {activeCategory?.name || "All Products"} · {total} item{total === 1 ? "" : "s"}
          </div>

          {products.length === 0 ? (
            <div className="py-20 text-center text-[15px] text-muted">No products found in this category.</div>
          ) : (
            <div className="grid grid-cols-2 gap-7 sm:grid-cols-3">
              {products.map((p, i) => (
                <AnimatedSection key={p.id} delay={Math.min(i, 6) * 0.05}>
                  <ProductCard product={p} />
                </AnimatedSection>
              ))}
            </div>
          )}

          {pageCount > 1 && (
            <div className="mt-12 flex justify-center gap-2">
              {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={`/shop?${new URLSearchParams({ ...(category ? { category } : {}), page: String(p) })}`}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-sm border text-sm no-underline",
                    p === page ? "border-terracotta text-terracotta" : "border-border text-ink"
                  )}
                >
                  {p}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
