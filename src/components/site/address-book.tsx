"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Address } from "@prisma/client";

const inputClass =
  "w-full border border-border bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none";
const labelClass = "mb-1.5 block text-xs tracking-wide text-muted uppercase";

const emptyForm = {
  label: "Home",
  fullName: "",
  phone: "",
  address: "",
  city: "",
  zip: "",
  country: "United States",
  isDefault: false,
};

export function AddressBook({ initial }: { initial: Address[] }) {
  const router = useRouter();
  const [addresses, setAddresses] = useState(initial);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSubmitting(false);
    if (res.ok) {
      const data = await res.json();
      setAddresses((prev) => [data.address, ...prev.map((a) => (form.isDefault ? { ...a, isDefault: false } : a))]);
      setForm(emptyForm);
      setShowForm(false);
      router.refresh();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remove this address?")) return;
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    await fetch(`/api/account/addresses/${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function handleSetDefault(id: string) {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    await fetch(`/api/account/addresses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    router.refresh();
  }

  return (
    <div className="max-w-md">
      <div className="mb-4 flex items-center justify-between">
        <div className="font-serif text-lg font-semibold">Saved Addresses</div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="cursor-pointer border-none bg-transparent text-xs text-terracotta underline"
        >
          {showForm ? "Cancel" : "+ Add address"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="mb-6 flex flex-col gap-3 rounded-sm border border-border bg-white p-5">
          <input required placeholder="Label (e.g. Home)" className={inputClass} value={form.label} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))} />
          <input required placeholder="Full name" className={inputClass} value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} />
          <input placeholder="Phone (optional)" className={inputClass} value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          <input required placeholder="Street address" className={inputClass} value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="City" className={inputClass} value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
            <input required placeholder="ZIP code" className={inputClass} value={form.zip} onChange={(e) => setForm((f) => ({ ...f, zip: e.target.value }))} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))} />
            Set as default
          </label>
          <button type="submit" disabled={submitting} className="cursor-pointer border-none bg-ink py-2.5 text-sm text-cream disabled:opacity-50">
            {submitting ? "Saving…" : "Save Address"}
          </button>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className={showForm ? "hidden" : "text-sm text-muted"}>No saved addresses yet.</div>
      ) : (
        <div className="flex flex-col gap-3">
          {addresses.map((a) => (
            <div key={a.id} className="rounded-sm border border-border bg-white p-4 text-sm">
              <div className="mb-1 flex items-center justify-between">
                <span className="font-medium">{a.label}</span>
                {a.isDefault ? (
                  <span className="text-xs text-sage">Default</span>
                ) : (
                  <button onClick={() => handleSetDefault(a.id)} className="cursor-pointer border-none bg-transparent text-xs text-ink underline">
                    Set as default
                  </button>
                )}
              </div>
              <div className="text-muted">{a.fullName}</div>
              <div className="text-muted">{a.address}, {a.city} {a.zip}</div>
              <button onClick={() => handleDelete(a.id)} className="mt-2 cursor-pointer border-none bg-transparent text-xs text-red-600 underline">
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
