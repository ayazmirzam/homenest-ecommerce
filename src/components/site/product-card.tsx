"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Category, Product } from "@prisma/client";
import { ProductImage } from "./product-image";
import { formatPrice } from "@/lib/utils";

export type ProductWithCategory = Product & { category: Category };

export function ProductCard({ product }: { product: ProductWithCategory }) {
  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <Link href={`/product/${product.slug}`} className="group flex flex-col gap-3 no-underline text-ink">
        <div className="aspect-square overflow-hidden rounded-sm">
          <ProductImage
            src={product.images?.[0]}
            alt={product.name}
            className="transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="text-[11px] uppercase tracking-wider text-sage">{product.category.name}</div>
        <div className="text-[15px] leading-snug">{product.name}</div>
        <div className="flex items-center gap-2 text-sm text-terracotta">
          <span>{formatPrice(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price ? (
            <span className="text-xs text-muted line-through">{formatPrice(product.compareAtPrice)}</span>
          ) : null}
          {product.stock <= 0 ? <span className="ml-auto text-xs text-muted">Out of stock</span> : null}
        </div>
      </Link>
    </motion.div>
  );
}
