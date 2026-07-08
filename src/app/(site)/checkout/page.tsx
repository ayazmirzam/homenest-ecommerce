"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCart } from "@/components/site/cart-context";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@prisma/client";

export default function CheckoutPage() {
  const { items, ready, clear } = useCart();
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const ids = Object.keys(items);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    address: "",
    city: "",
    zip: "",
    country: "United States",
    notes: "",
  });

  useEffect(() => {
    if (!ready) return;
    if (ids.length === 0) {
      setLoading(false);
      return;
    }
    fetch(`/api/products?ids=${ids.join(",")}`)
      .then((res) => res.json())
      .then((data) => setProducts(data.items || []))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, JSON.stringify(ids)]);

  // Prefill the form from the logged-in customer's profile + default address.
  useEffect(() => {
    if (sessionStatus !== "authenticated" || session?.user?.role !== "CUSTOMER") return;
    fetch("/api/account")
      .then((res) => res.json())
      .then((data) => {
        const defaultAddress = data.addresses?.find((a: { isDefault: boolean }) => a.isDefault) || data.addresses?.[0];
        setForm((f) => ({
          ...f,
          customerName: f.customerName || data.customer?.name || "",
          customerEmail: f.customerEmail || data.customer?.email || "",
          customerPhone: f.customerPhone || data.customer?.phone || "",
          address: f.address || defaultAddress?.address || "",
          city: f.city || defaultAddress?.city || "",
          zip: f.zip || defaultAddress?.zip || "",
          country: defaultAddress?.country || f.country,
        }));
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionStatus]);

  const lines = products.map((p) => ({ product: p, qty: items[p.id] || 0 }));
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: lines.map((l) => ({ productId: l.product.id, qty: l.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not place order");

      clear();
      router.push(`/checkout/success?order=${data.order.orderNumber}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  if (!ready || loading) {
    return <div className="mx-auto max-w-4xl px-6 py-24 text-center text-muted">Loading…</div>;
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-24 text-center">
        <p className="mb-5 text-[15px] text-muted">Your cart is empty.</p>
        <a href="/shop" className="border-b border-terracotta text-sm no-underline">Continue shopping →</a>
      </div>
    );
  }

  const inputClass =
    "border border-border bg-white px-4 py-3.5 text-sm placeholder:text-muted focus:border-terracotta focus:outline-none";

  return (
    <div className="mx-auto max-w-5xl px-6 py-14 sm:px-10">
      <div className="grid gap-16 lg:grid-cols-[1fr_380px] lg:items-start">
        <form onSubmit={handleSubmit}>
          <h1 className="mb-8 font-serif text-3xl font-semibold">Checkout</h1>

          <div className="mb-4 text-xs tracking-widest text-muted uppercase">Shipping Address</div>
          <div className="mb-8 grid grid-cols-2 gap-4">
            <input required placeholder="Full name" className={cnFull(inputClass)} value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
            <input required type="email" placeholder="Email address" className={cnFull(inputClass)} value={form.customerEmail}
              onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} />
            <input placeholder="Phone (optional)" className={cnFull(inputClass)} value={form.customerPhone}
              onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} />
            <input required placeholder="Street address" className={cnFull(inputClass)} value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <input required placeholder="City" className={inputClass} value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <input required placeholder="ZIP code" className={inputClass} value={form.zip}
              onChange={(e) => setForm({ ...form, zip: e.target.value })} />
          </div>

          <div className="mb-4 text-xs tracking-widest text-muted uppercase">Notes</div>
          <textarea
            placeholder="Delivery notes (optional)"
            rows={3}
            className={`mb-8 w-full resize-y ${inputClass}`}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />

          <div className="mb-6 text-xs text-muted">
            Payment: Cash on delivery. Online payment gateway integration is coming soon.
          </div>

          {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer border-none bg-ink py-4.5 text-sm tracking-wide text-cream disabled:opacity-50"
          >
            {submitting ? "Placing order…" : "Place Order"}
          </button>
        </form>

        <div className="rounded-sm bg-cream-dark p-8">
          <div className="mb-5 font-serif text-xl font-semibold">Order Summary</div>
          <div className="mb-5 flex flex-col gap-4">
            {lines.map((l) => (
              <div key={l.product.id} className="flex justify-between text-sm">
                <span className="text-muted">{l.product.name} × {l.qty}</span>
                <span>{formatPrice(l.product.price * l.qty)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between border-t border-border pt-4 text-sm text-muted">
            <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
          </div>
          <div className="mb-5 flex justify-between text-sm text-muted">
            <span>Shipping</span><span>Free</span>
          </div>
          <div className="flex justify-between border-t border-border pt-4 text-[17px]">
            <span>Total</span><span>{formatPrice(subtotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function cnFull(base: string) {
  return `col-span-2 ${base} sm:col-span-1`;
}
