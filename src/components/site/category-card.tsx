"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Category } from "@prisma/client";
import { ProductImage } from "./product-image";

export function CategoryCard({ category }: { category: Category }) {
  return (
    <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.25, ease: "easeOut" }}>
      <Link href={`/shop?category=${category.slug}`} className="group flex flex-col gap-3 no-underline text-ink">
        <div className="h-40 overflow-hidden rounded-sm">
          <ProductImage
            src={category.imageUrl}
            alt={category.name}
            className="transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <span className="text-[15px]">{category.name}</span>
      </Link>
    </motion.div>
  );
}
