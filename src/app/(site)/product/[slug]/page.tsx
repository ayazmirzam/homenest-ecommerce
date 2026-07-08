import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ProductImage } from "@/components/site/product-image";
import { ProductCard } from "@/components/site/product-card";
import { AddToCartPanel } from "@/components/site/add-to-cart-panel";
import { AnimatedSection } from "@/components/site/animated-section";
import { formatPrice } from "@/lib/utils";

async function getProduct(slug: string) {
  return prisma.product.findFirst({ where: { slug, isActive: true }, include: { category: true } });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.metaTitle || product.name,
    description: product.metaDescription || product.blurb || product.description,
    openGraph: { images: product.images?.[0] ? [product.images[0]] : [] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: { categoryId: product.categoryId, isActive: true, NOT: { id: product.id } },
    include: { category: true },
    take: 4,
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images,
    sku: product.sku || product.id,
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 sm:px-10">
      {/* eslint-disable-next-line @next/next/no-sync-scripts */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mb-8 text-[13px] text-muted">
        <Link href="/shop" className="no-underline">Shop</Link>
        {" / "}
        <Link href={`/shop?category=${product.category.slug}`} className="no-underline">{product.category.name}</Link>
        {" / "}
        <span className="text-ink">{product.name}</span>
      </div>

      <div className="grid gap-16 lg:grid-cols-2">
        <AnimatedSection className="h-[420px] overflow-hidden rounded-sm sm:h-[480px]">
          <ProductImage src={product.images?.[0]} alt={product.name} sizes="(min-width: 1024px) 50vw, 100vw" />
        </AnimatedSection>

        <AnimatedSection delay={0.12}>
          <div className="mb-3.5 text-xs tracking-widest text-sage uppercase">{product.category.name}</div>
          <h1 className="mb-3.5 font-serif text-4xl font-semibold">{product.name}</h1>
          <div className="mb-6 text-xl text-terracotta">{formatPrice(product.price)}</div>
          <p className="mb-2 max-w-md text-[15px] leading-relaxed text-muted">
            {product.blurb || product.description}
          </p>
          {product.material && (
            <div className="mb-8 text-sm text-muted">Material: {product.material}</div>
          )}

          <AddToCartPanel productId={product.id} stock={product.stock} />
        </AnimatedSection>
      </div>

      {related.length > 0 && (
        <div className="mt-20">
          <h2 className="mb-7 font-serif text-2xl font-semibold">You may also like</h2>
          <div className="grid grid-cols-2 gap-7 sm:grid-cols-4">
            {related.map((p, i) => (
              <AnimatedSection key={p.id} delay={i * 0.05}>
                <ProductCard product={p} />
              </AnimatedSection>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
