import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { DeleteButton } from "@/components/admin/delete-button";

export default async function AdminBannersPage() {
  const banners = await prisma.banner.findMany({ orderBy: { order: "asc" } });

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold text-ink">Banners</h1>
        <Link href="/admin/banners/new" className="bg-ink px-5 py-2.5 text-sm text-cream no-underline">
          + New Banner
        </Link>
      </div>

      <div className="overflow-hidden rounded-sm border border-border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-cream text-xs text-muted uppercase">
            <tr>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Link</th>
              <th className="px-5 py-3">Order</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {banners.map((b) => (
              <tr key={b.id} className="border-b border-border last:border-0">
                <td className="px-5 py-3">{b.title}</td>
                <td className="px-5 py-3 text-muted">{b.linkUrl || "—"}</td>
                <td className="px-5 py-3">{b.order}</td>
                <td className="px-5 py-3">{b.isActive ? <span className="text-sage">Active</span> : <span className="text-muted">Hidden</span>}</td>
                <td className="px-5 py-3 text-right">
                  <div className="flex justify-end gap-3">
                    <Link href={`/admin/banners/${b.id}/edit`} className="text-xs text-ink underline">Edit</Link>
                    <DeleteButton url={`/api/admin/banners/${b.id}`} confirmText={`Delete "${b.title}"?`} />
                  </div>
                </td>
              </tr>
            ))}
            {banners.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-muted">No banners yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
