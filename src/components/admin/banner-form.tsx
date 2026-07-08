"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Banner } from "@prisma/client";
import { ImageUploader } from "./image-uploader";

const inputClass =
  "w-full border border-border bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none";
const labelClass = "mb-1.5 block text-xs tracking-wide text-muted uppercase";

export function BannerForm({ initial }: { initial?: Banner }) {
  const router = useRouter();
  const isEdit = !!initial;

  const [form, setForm] = useState({
    title: initial?.title || "",
    subtitle: initial?.subtitle || "",
    linkUrl: initial?.linkUrl || "",
    buttonText: initial?.buttonText || "",
    order: initial?.order ?? 0,
    isActive: initial?.isActive ?? true,
  });
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const url = isEdit ? `/api/admin/banners/${initial!.id}` : "/api/admin/banners";
    const method = isEdit ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, imageUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save banner");
      router.push("/admin/banners");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl">
      <div className="mb-6 grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className={labelClass}>Title</label>
          <input required className={inputClass} value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
        </div>
        <div className="col-span-2">
          <label className={labelClass}>Subtitle (optional)</label>
          <input className={inputClass} value={form.subtitle || ""} onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))} />
        </div>
        <div>
          <label className={labelClass}>Link URL (optional)</label>
          <input className={inputClass} placeholder="/shop" value={form.linkUrl || ""} onChange={(e) => setForm((f) => ({ ...f, linkUrl: e.target.value }))} />
        </div>
        <div>
          <label className={labelClass}>Button text (optional)</label>
          <input className={inputClass} value={form.buttonText || ""} onChange={(e) => setForm((f) => ({ ...f, buttonText: e.target.value }))} />
        </div>
        <div>
          <label className={labelClass}>Display order</label>
          <input type="number" className={inputClass} value={form.order} onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))} />
        </div>
        <div className="flex items-end">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />
            Active (visible on homepage)
          </label>
        </div>
      </div>

      <div className="mb-8">
        <ImageUploader value={imageUrl} onChange={setImageUrl} label="Banner image" />
      </div>

      {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

      <button type="submit" disabled={submitting} className="cursor-pointer border-none bg-ink px-7 py-3 text-sm tracking-wide text-cream disabled:opacity-50">
        {submitting ? "Saving…" : isEdit ? "Save Changes" : "Create Banner"}
      </button>
    </form>
  );
}
