import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ProductImage } from "@/components/site/product-image";

export const metadata: Metadata = {
  title: "About",
  description: "Learn about HomeNest's story, materials, and values.",
};

export default async function AboutPage() {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "main" } });
  const paragraphs = (settings?.aboutContent || "").split(/\n+/).filter(Boolean);

  return (
    <div>
      <div className="mx-auto max-w-6xl px-6 py-20 text-center sm:px-10">
        <div className="mb-5 text-[13px] tracking-[0.24em] text-sage uppercase">Our Story</div>
        <h1 className="mx-auto max-w-3xl font-serif text-4xl font-semibold leading-tight sm:text-5xl">
          We believe organization should feel like part of your home, not a chore hidden in a drawer.
        </h1>
      </div>

      <div className="mx-auto mb-20 h-[300px] max-w-6xl overflow-hidden rounded-sm px-6 sm:h-[420px] sm:px-10">
        <ProductImage src={settings?.storyImageUrl} alt="Studio / lifestyle photo" />
      </div>

      <div className="mx-auto flex max-w-2xl flex-col gap-7 px-6 pb-20 sm:px-10">
        {(paragraphs.length ? paragraphs : [
          "HomeNest started with a simple frustration: most storage products are designed to be hidden away.",
        ]).map((p, i) => (
          <p key={i} className="text-[17px] leading-relaxed text-muted">{p}</p>
        ))}
      </div>

      <div className="bg-cream-dark px-6 py-20 sm:px-10">
        <div className="mx-auto grid max-w-6xl gap-12 sm:grid-cols-3">
          <div>
            <div className="mb-3.5 font-serif text-xl font-semibold">Honest Materials</div>
            <div className="text-sm leading-relaxed text-muted">Natural fiber, wood, and ceramic — nothing synthetic that doesn&apos;t need to be.</div>
          </div>
          <div>
            <div className="mb-3.5 font-serif text-xl font-semibold">Made to Last</div>
            <div className="text-sm leading-relaxed text-muted">Built for daily use, backed by a two-year quality guarantee.</div>
          </div>
          <div>
            <div className="mb-3.5 font-serif text-xl font-semibold">Quiet Design</div>
            <div className="text-sm leading-relaxed text-muted">Organization that recedes into the room instead of shouting for attention.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
