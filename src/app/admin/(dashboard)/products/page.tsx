import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { DeleteButton } from "@/components/admin/delete-button";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold text-ink">Products</h1>
        <Link href="/admin/products/new" className="bg-ink px-5 py-2.5 text-sm text-cream no-underline">
          + New Product
        </Link>
      </div>

      <div className="overflow-hidden rounded-sm border border-border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-cream text-xs text-muted uppercase">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Price</th>
              <th className="px-5 py-3">Stock</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="px-5 py-3">{p.name}</td>
                <td className="px-5 py-3 text-muted">{p.category.name}</td>
                <td className="px-5 py-3">{formatPrice(p.price)}</td>
                <td className="px-5 py-3">
                  <span className={p.stock <= 5 ? "text-red-600" : ""}>{p.stock}</span>
                </td>
                <td className="px-5 py-3">
                  {p.isActive ? <span className="text-sage">Active</span> : <span className="text-muted">Hidden</span>}
                  {p.isFeatured ? <span className="ml-2 text-xs text-terracotta">★ Featured</span> : null}
                </td>
                <td className="px-5 py-3 text-right">
                  <div className="flex justify-end gap-3">
                    <Link href={`/admin/products/${p.id}/edit`} className="text-xs text-ink underline">Edit</Link>
                    <DeleteButton url={`/api/admin/products/${p.id}`} confirmText={`Delete "${p.name}"?`} />
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-muted">No products yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
