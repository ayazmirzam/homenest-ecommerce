import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

const STATUSES = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const orders = await prisma.order.findMany({
    where: status ? { status: status as (typeof STATUSES)[number] } : undefined,
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-ink">Orders</h1>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/admin/orders" className={`rounded-sm border px-3 py-1.5 text-xs no-underline ${!status ? "border-terracotta text-terracotta" : "border-border text-ink"}`}>
          All
        </Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/admin/orders?status=${s}`} className={`rounded-sm border px-3 py-1.5 text-xs no-underline ${status === s ? "border-terracotta text-terracotta" : "border-border text-ink"}`}>
            {s}
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-sm border border-border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-cream text-xs text-muted uppercase">
            <tr>
              <th className="px-5 py-3">Order #</th>
              <th className="px-5 py-3">Customer</th>
              <th className="px-5 py-3">Total</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-border last:border-0">
                <td className="px-5 py-3">{o.orderNumber}</td>
                <td className="px-5 py-3">{o.customerName}</td>
                <td className="px-5 py-3">{formatPrice(o.total)}</td>
                <td className="px-5 py-3">{o.status}</td>
                <td className="px-5 py-3 text-muted">{o.createdAt.toLocaleDateString()}</td>
                <td className="px-5 py-3 text-right">
                  <Link href={`/admin/orders/${o.id}`} className="text-xs text-ink underline">View</Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-muted">No orders found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
