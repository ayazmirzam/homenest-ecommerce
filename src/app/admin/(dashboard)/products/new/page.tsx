import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { order: "asc" } });
  return (
    <div>
      <h1 className="mb-8 font-serif text-3xl font-semibold text-ink">New Product</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
