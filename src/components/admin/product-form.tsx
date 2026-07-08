"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Category, Product } from "@prisma/client";
import { ImageUploader } from "./image-uploader";
import { slugify } from "@/lib/utils";

const inputClass =
  "w-full border border-border bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none";
const labelClass = "mb-1.5 block text-xs tracking-wide text-muted uppercase";

export function ProductForm({ initial, categories }: { initial?: Product; categories: Category[] }) {
  const router = useRouter();
  const isEdit = !!initial;

  const [form, setForm] = useState({
    name: initial?.name || "",
    slug: initial?.slug || "",
    description: initial?.description || "",
    blurb: initial?.blurb || "",
    price: initial?.price ?? 0,
    compareAtPrice: initial?.compareAtPrice ?? undefined,
    stock: initial?.stock ?? 0,
    sku: initial?.sku || "",
    material: initial?.material || "",
    categoryId: initial?.categoryId || categories[0]?.id || "",
    isFeatured: initial?.isFeatured ?? false,
    isActive: initial?.isActive ?? true,
    metaTitle: initial?.metaTitle || "",
    metaDescription: initial?.metaDescription || "",
  });
  const [images, setImages] = useState<string[]>(initial?.images || []);
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = { ...form, images };
    const url = isEdit ? `/api/admin/products/${initial!.id}` : "/api/admin/products";
    const method = isEdit ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save product");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl">
      <div className="mb-6 grid grid-cols-2 gap-4">
        <div className="col-span-2 sm:col-span-1">
          <label className={labelClass}>Name</label>
          <input
            required
            className={inputClass}
            value={form.name}
            onChange={(e) => {
              const name = e.target.value;
              setForm((f) => ({ ...f, name, slug: slugTouched ? f.slug : slugify(name) }));
            }}
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label className={labelClass}>Slug</label>
          <input
            required
            className={inputClass}
            value={form.slug}
            onChange={(e) => {
              setSlugTouched(true);
              setForm((f) => ({ ...f, slug: e.target.value }));
            }}
          />
        </div>

        <div className="col-span-2">
          <label className={labelClass}>Description</label>
          <textarea
            required
            rows={3}
            className={`resize-y ${inputClass}`}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </div>

        <div className="col-span-2">
          <label className={labelClass}>Short blurb (shown on product cards)</label>
          <input
            className={inputClass}
            value={form.blurb || ""}
            onChange={(e) => setForm((f) => ({ ...f, blurb: e.target.value }))}
          />
        </div>

        <div>
          <label className={labelClass}>Price (USD)</label>
          <input
            required
            type="number"
            step="0.01"
            min="0"
            className={inputClass}
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
          />
        </div>
        <div>
          <label className={labelClass}>Compare-at price (optional)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            className={inputClass}
            value={form.compareAtPrice ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, compareAtPrice: e.target.value ? Number(e.target.value) : undefined }))}
          />
        </div>

        <div>
          <label className={labelClass}>Stock</label>
          <input
            required
            type="number"
            min="0"
            className={inputClass}
            value={form.stock}
            onChange={(e) => setForm((f) => ({ ...f, stock: Number(e.target.value) }))}
          />
        </div>
        <div>
          <label className={labelClass}>SKU (optional)</label>
          <input
            className={inputClass}
            value={form.sku || ""}
            onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
          />
        </div>

        <div>
          <label className={labelClass}>Material (optional)</label>
          <input
            className={inputClass}
            value={form.material || ""}
            onChange={(e) => setForm((f) => ({ ...f, material: e.target.value }))}
          />
        </div>
        <div>
          <label className={labelClass}>Category</label>
          <select
            required
            className={inputClass}
            value={form.categoryId}
            onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-6">
        <label className={labelClass}>Product images</label>
        <div className="flex flex-wrap gap-4">
          {images.map((img, idx) => (
            <div key={idx} className="relative">
              <ImageUploader
                value={img}
                onChange={(url) => setImages((prev) => prev.map((p, i) => (i === idx ? url : p)))}
                label={`Image ${idx + 1}`}
              />
              <button
                type="button"
                onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                className="mt-1 cursor-pointer border-none bg-transparent text-xs text-red-600 underline"
              >
                Remove
              </button>
            </div>
          ))}
          <ImageUploader value="" onChange={(url) => setImages((prev) => [...prev, url])} label={`Image ${images.length + 1}`} />
        </div>
      </div>

      <div className="mb-6 flex gap-8">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
          />
          Featured on homepage
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
          />
          Active (visible in shop)
        </label>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 border-t border-border pt-6">
        <div className="col-span-2">
          <label className={labelClass}>SEO meta title (optional)</label>
          <input
            className={inputClass}
            value={form.metaTitle || ""}
            onChange={(e) => setForm((f) => ({ ...f, metaTitle: e.target.value }))}
          />
        </div>
        <div className="col-span-2">
          <label className={labelClass}>SEO meta description (optional)</label>
          <textarea
            rows={2}
            className={`resize-y ${inputClass}`}
            value={form.metaDescription || ""}
            onChange={(e) => setForm((f) => ({ ...f, metaDescription: e.target.value }))}
          />
        </div>
      </div>

      {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

      <button
        type="submit"
        disabled={submitting}
        className="cursor-pointer border-none bg-ink px-7 py-3 text-sm tracking-wide text-cream disabled:opacity-50"
      >
        {submitting ? "Saving…" : isEdit ? "Save Changes" : "Create Product"}
      </button>
    </form>
  );
}
