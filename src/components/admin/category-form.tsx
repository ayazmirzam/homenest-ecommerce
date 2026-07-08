"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Category } from "@prisma/client";
import { ImageUploader } from "./image-uploader";
import { slugify } from "@/lib/utils";

const inputClass =
  "w-full border border-border bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none";
const labelClass = "mb-1.5 block text-xs tracking-wide text-muted uppercase";

export function CategoryForm({ initial }: { initial?: Category }) {
  const router = useRouter();
  const isEdit = !!initial;

  const [form, setForm] = useState({
    name: initial?.name || "",
    slug: initial?.slug || "",
    description: initial?.description || "",
    order: initial?.order ?? 0,
    isActive: initial?.isActive ?? true,
    metaTitle: initial?.metaTitle || "",
    metaDescription: initial?.metaDescription || "",
  });
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl || "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const url = isEdit ? `/api/admin/categories/${initial!.id}` : "/api/admin/categories";
    const method = isEdit ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, imageUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save category");
      router.push("/admin/categories");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl">
      <div className="mb-6 grid grid-cols-2 gap-4">
        <div>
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
        <div>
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
          <label className={labelClass}>Description (optional)</label>
          <textarea
            rows={2}
            className={`resize-y ${inputClass}`}
            value={form.description || ""}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </div>
        <div>
          <label className={labelClass}>Display order</label>
          <input
            type="number"
            className={inputClass}
            value={form.order}
            onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))}
          />
        </div>
        <div className="flex items-end">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
            />
            Active (visible in shop)
          </label>
        </div>
      </div>

      <div className="mb-8">
        <ImageUploader value={imageUrl} onChange={setImageUrl} label="Category image" />
      </div>

      {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

      <button
        type="submit"
        disabled={submitting}
        className="cursor-pointer border-none bg-ink px-7 py-3 text-sm tracking-wide text-cream disabled:opacity-50"
      >
        {submitting ? "Saving…" : isEdit ? "Save Changes" : "Create Category"}
      </button>
    </form>
  );
}
