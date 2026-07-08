"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const inputClass =
  "w-full border border-border bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none";
const labelClass = "mb-1.5 block text-xs tracking-wide text-muted uppercase";

export function AccountProfileForm({
  email,
  initialName,
  initialPhone,
}: {
  email: string;
  initialName: string;
  initialPhone: string | null;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone }),
    });
    setSaving(false);
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md rounded-sm border border-border bg-white p-6">
      <div className="mb-4">
        <label className={labelClass}>Email</label>
        <input disabled className={`${inputClass} bg-cream text-muted`} value={email} />
      </div>
      <div className="mb-4">
        <label className={labelClass}>Full name</label>
        <input required className={inputClass} value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} />
      </div>
      <div className="mb-5">
        <label className={labelClass}>Phone</label>
        <input className={inputClass} value={phone} onChange={(e) => { setPhone(e.target.value); setSaved(false); }} />
      </div>
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer border-none bg-ink px-6 py-2.5 text-sm tracking-wide text-cream disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save Changes"}
        </button>
        {saved && <span className="text-sm text-sage">Saved.</span>}
      </div>
    </form>
  );
}
