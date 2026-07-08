"use client";

import { useRef, useState } from "react";
import Image from "next/image";

export function ImageUploader({
  value,
  onChange,
  label = "Image",
}: {
  value?: string | null;
  onChange: (url: string) => void;
  label?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <label className="mb-1.5 block text-xs tracking-wide text-muted uppercase">{label}</label>
      <div className="flex items-center gap-4">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-border bg-cream-dark">
          {value ? (
            <div className="relative h-full w-full">
              <Image src={value} alt="Preview" fill className="object-cover" />
            </div>
          ) : (
            <span className="px-2 text-center text-[11px] text-muted">No image</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="cursor-pointer border border-border bg-white px-4 py-2 text-xs disabled:opacity-50"
          >
            {uploading ? "Uploading…" : "Upload image"}
          </button>
          <input
            type="text"
            placeholder="or paste an image URL"
            defaultValue={value && value.startsWith("http") ? value : ""}
            onBlur={(e) => {
              if (e.target.value) onChange(e.target.value);
            }}
            className="w-56 border border-border px-2.5 py-1.5 text-xs focus:border-terracotta focus:outline-none"
          />
          {error && <div className="text-xs text-red-600">{error}</div>}
        </div>
      </div>
    </div>
  );
}
