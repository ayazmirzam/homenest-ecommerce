"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/components/site/cart-context";
import { ProductImage } from "@/components/site/product-image";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@prisma/client";

export default function CartPage() {
  const { items, ready, updateQty, removeItem, count } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const ids = Object.keys(items);

  useEffect(() => {
    if (!ready) return;
    if (ids.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch(`/api/products?ids=${ids.join(",")}`)
      .then((res) => res.json())
      .then((data) => setProducts(data.items || []))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, JSON.stringify(ids)]);

  const lines = products.map((p) => ({ product: p, qty: items[p.id] || 0 }));
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

  if (!ready || loading) {
    return <div className="mx-auto max-w-4xl px-6 py-24 text-center text-muted">Loading cart…</div>;
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-14 sm:px-10">
      <h1 className="mb-10 font-serif text-4xl font-semibold">Your Cart</h1>

      {count === 0 || lines.length === 0 ? (
        <div className="py-20 text-center">
          <div className="mb-5 text-[15px] text-muted">Your cart is empty.</div>
          <Link href="/shop" className="border-b border-terracotta text-sm no-underline">
            Continue shopping →
          </Link>
        </div>
      ) : (
        <div className="grid gap-14 lg:grid-cols-[1fr_320px] lg:items-start">
          <div className="flex flex-col">
            <AnimatePresence initial={false}>
            {lines.map(({ product, qty }) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="grid grid-cols-[96px_1fr_auto] items-center gap-5 overflow-hidden border-b border-border py-5"
              >
                <div className="h-24 w-24 overflow-hidden rounded-sm">
                  <ProductImage src={product.images?.[0]} alt={product.name} />
                </div>
                <div>
                  <Link href={`/product/${product.slug}`} className="mb-1 block text-[15px] no-underline text-ink">
                    {product.name}
                  </Link>
                  <div className="mb-2.5 text-[13px] text-muted">{formatPrice(product.price)} each</div>
                  <div className="flex items-center gap-3.5">
                    <div className="flex items-center rounded-sm border border-border">
                      <button
                        onClick={() => updateQty(product.id, qty - 1)}
                        className="h-8 w-7 cursor-pointer border-none bg-transparent text-sm"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-[13px]">{qty}</span>
                      <button
                        onClick={() => updateQty(product.id, qty + 1)}
                        className="h-8 w-7 cursor-pointer border-none bg-transparent text-sm"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(product.id)}
                      className="cursor-pointer border-none bg-transparent text-[13px] text-muted underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="text-[15px] font-medium">{formatPrice(product.price * qty)}</div>
              </motion.div>
            ))}
            </AnimatePresence>
          </div>

          <div className="rounded-sm bg-cream-dark p-8">
            <div className="mb-5 font-serif text-xl font-semibold">Order Summary</div>
            <div className="mb-2.5 flex justify-between text-sm text-muted">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="mb-5 flex justify-between text-sm text-muted">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="mb-6 flex justify-between border-t border-border pt-4 text-[17px]">
              <span>Total</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <Link
              href="/checkout"
              className="block bg-ink py-4 text-center text-sm tracking-wide text-cream no-underline"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
