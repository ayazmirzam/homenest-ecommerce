import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductImage } from "@/components/site/product-image";
import { ProductCard } from "@/components/site/product-card";
import { CategoryCard } from "@/components/site/category-card";
import { AnimatedSection } from "@/components/site/animated-section";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, categories, featured, banners] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "main" } }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
    prisma.product.findMany({
      where: { isFeatured: true, isActive: true },
      include: { category: true },
      take: 4,
      orderBy: { createdAt: "desc" },
    }),
    prisma.banner.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
  ]);

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-16 px-6 py-16 sm:px-10 sm:py-24 lg:grid-cols-2">
        <AnimatedSection>
          <div className="mb-5 text-[13px] tracking-[0.24em] text-sage uppercase">New Season Organization</div>
          <h1 className="mb-6 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            {settings?.heroTitle || "A calmer home, thoughtfully arranged."}
          </h1>
          <p className="mb-9 max-w-md text-base leading-relaxed text-muted">
            {settings?.heroSubtitle ||
              "Elevated storage and organization pieces for every room — from kitchen to closet."}
          </p>
          <Link
            href="/shop"
            className="inline-block bg-ink px-9 py-4 text-sm tracking-wide text-cream no-underline hover:bg-ink/90"
          >
            {settings?.heroButtonText || "Shop All Products"}
          </Link>
        </AnimatedSection>
        <AnimatedSection delay={0.15} className="h-[420px] overflow-hidden rounded-sm">
          <ProductImage src={settings?.heroImageUrl} alt="HomeNest hero" />
        </AnimatedSection>
      </section>

      {/* Promo banners */}
      {banners.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pb-8 sm:px-10">
          <div className="grid gap-4 sm:grid-cols-2">
            {banners.map((banner, i) => (
              <AnimatedSection key={banner.id} delay={i * 0.08}>
                <Link
                  href={banner.linkUrl || "/shop"}
                  className="flex items-center justify-between gap-4 rounded-sm bg-cream-dark px-7 py-6 no-underline text-ink transition hover:brightness-95"
                >
                  <div>
                    <div className="font-serif text-lg font-semibold">{banner.title}</div>
                    {banner.subtitle ? <div className="mt-1 text-sm text-muted">{banner.subtitle}</div> : null}
                  </div>
                  {banner.buttonText ? (
                    <span className="whitespace-nowrap text-sm text-terracotta">{banner.buttonText} →</span>
                  ) : null}
                </Link>
              </AnimatedSection>
            ))}
          </div>
        </section>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-16 sm:px-10">
          <div className="mb-8 flex items-baseline justify-between">
            <h2 className="font-serif text-3xl font-semibold">Shop by Category</h2>
            <Link href="/shop" className="text-sm no-underline">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((cat, i) => (
              <AnimatedSection key={cat.id} delay={i * 0.05}>
                <CategoryCard category={cat} />
              </AnimatedSection>
            ))}
          </div>
        </section>
      )}

      {/* Featured products */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pb-16 sm:px-10">
          <h2 className="mb-8 font-serif text-3xl font-semibold">Featured Products</h2>
          <div className="grid grid-cols-2 gap-7 sm:grid-cols-3 lg:grid-cols-4">
            {featured.map((p, i) => (
              <AnimatedSection key={p.id} delay={i * 0.05}>
                <ProductCard product={p} />
              </AnimatedSection>
            ))}
          </div>
        </section>
      )}

      {/* Brand story */}
      <section className="bg-cream-dark px-6 py-20 sm:px-10">
        <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-2">
          <AnimatedSection className="h-[340px] overflow-hidden rounded-sm">
            <ProductImage src={settings?.storyImageUrl} alt="Our story" />
          </AnimatedSection>
          <AnimatedSection delay={0.1}>
            <h2 className="mb-5 font-serif text-3xl font-semibold">
              {settings?.storyTitle || "Made with care, kept simple."}
            </h2>
            <p className="mb-7 max-w-md text-base leading-relaxed text-muted">
              {settings?.storyDescription ||
                "Every HomeNest piece is chosen for honest materials and quiet design."}
            </p>
            <Link href="/about" className="border-b border-terracotta pb-0.5 text-sm no-underline">
              Our story →
            </Link>
          </AnimatedSection>
        </div>
      </section>
    </div>
  );
}
