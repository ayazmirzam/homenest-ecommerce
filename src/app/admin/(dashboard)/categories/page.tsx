import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { DeleteButton } from "@/components/admin/delete-button";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold text-ink">Categories</h1>
        <Link href="/admin/categories/new" className="bg-ink px-5 py-2.5 text-sm text-cream no-underline">
          + New Category
        </Link>
      </div>

      <div className="overflow-hidden rounded-sm border border-border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-cream text-xs text-muted uppercase">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Slug</th>
              <th className="px-5 py-3">Products</th>
              <th className="px-5 py-3">Order</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} className="border-b border-border last:border-0">
                <td className="px-5 py-3">{c.name}</td>
                <td className="px-5 py-3 text-muted">{c.slug}</td>
                <td className="px-5 py-3">{c._count.products}</td>
                <td className="px-5 py-3">{c.order}</td>
                <td className="px-5 py-3">{c.isActive ? <span className="text-sage">Active</span> : <span className="text-muted">Hidden</span>}</td>
                <td className="px-5 py-3 text-right">
                  <div className="flex justify-end gap-3">
                    <Link href={`/admin/categories/${c.id}/edit`} className="text-xs text-ink underline">Edit</Link>
                    <DeleteButton url={`/api/admin/categories/${c.id}`} confirmText={`Delete "${c.name}"?`} />
                  </div>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-muted">No categories yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
