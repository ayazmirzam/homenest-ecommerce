"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];
const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"];

export function OrderStatusForm({
  orderId,
  status,
  paymentStatus,
}: {
  orderId: string;
  status: string;
  paymentStatus: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState({ status, paymentStatus });
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    router.refresh();
  }

  const selectClass = "border border-border bg-white px-3 py-2 text-sm";

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div>
        <label className="mb-1.5 block text-xs tracking-wide text-muted uppercase">Order status</label>
        <select className={selectClass} value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1.5 block text-xs tracking-wide text-muted uppercase">Payment status</label>
        <select className={selectClass} value={form.paymentStatus} onChange={(e) => setForm((f) => ({ ...f, paymentStatus: e.target.value }))}>
          {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <button
        onClick={handleSave}
        disabled={saving}
        className="cursor-pointer border-none bg-ink px-6 py-2.5 text-sm text-cream disabled:opacity-50"
      >
        {saving ? "Saving…" : "Update"}
      </button>
    </div>
  );
}
