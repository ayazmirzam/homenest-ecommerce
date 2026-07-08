"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "./cart-context";

export function AddToCartPanel({ productId, stock }: { productId: string; stock: number }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const outOfStock = stock <= 0;

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <div className="flex items-center rounded-sm border border-border">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="h-11 w-10 cursor-pointer border-none bg-transparent text-base text-ink"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="w-8 text-center text-[15px]">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(stock || 99, q + 1))}
            className="h-11 w-10 cursor-pointer border-none bg-transparent text-base text-ink"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          disabled={outOfStock}
          onClick={() => {
            addItem(productId, qty);
            setAdded(true);
            window.setTimeout(() => setAdded(false), 2500);
          }}
          className="flex-1 cursor-pointer border-none bg-ink px-6 py-4 text-sm tracking-wide text-cream disabled:cursor-not-allowed disabled:opacity-40"
        >
          {outOfStock ? "Out of Stock" : "Add to Cart"}
        </motion.button>
      </div>
      <AnimatePresence>
        {added && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="mb-2 text-sm text-sage"
          >
            Added to cart.{" "}
            <Link href="/cart" className="border-b border-sage no-underline">
              View cart →
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
