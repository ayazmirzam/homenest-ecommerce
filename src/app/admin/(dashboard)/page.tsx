import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export default async function AdminDashboardPage() {
  const [productCount, categoryCount, orderCount, pendingOrders, unreadMessages, revenueAgg, lowStock, recentOrders] =
    await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.contactMessage.count({ where: { isRead: false } }),
      prisma.order.aggregate({ _sum: { total: true }, where: { paymentStatus: "PAID" } }),
      prisma.product.findMany({ where: { stock: { lte: 5 }, isActive: true }, orderBy: { stock: "asc" }, take: 5 }),
      prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    ]);

  const cards = [
    { label: "Products", value: productCount, href: "/admin/products" },
    { label: "Categories", value: categoryCount, href: "/admin/categories" },
    { label: "Orders", value: orderCount, href: "/admin/orders" },
    { label: "Pending Orders", value: pendingOrders, href: "/admin/orders?status=PENDING" },
    { label: "Unread Messages", value: unreadMessages, href: "/admin/messages" },
    { label: "Revenue (paid)", value: formatPrice(revenueAgg._sum.total || 0), href: "/admin/orders" },
  ];

  return (
    <div>
      <h1 className="mb-8 font-serif text-3xl font-semibold text-ink">Dashboard</h1>

      <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-sm border border-border bg-white p-5 no-underline text-ink hover:border-terracotta"
          >
            <div className="mb-1 text-2xl font-semibold">{card.value}</div>
            <div className="text-xs text-muted">{card.label}</div>
          </Link>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-sm border border-border bg-white p-6">
          <div className="mb-4 font-serif text-lg font-semibold">Recent Orders</div>
          {recentOrders.length === 0 ? (
            <div className="text-sm text-muted">No orders yet.</div>
          ) : (
            <div className="flex flex-col gap-3">
              {recentOrders.map((o) => (
                <Link
                  key={o.id}
                  href={`/admin/orders/${o.id}`}
                  className="flex items-center justify-between border-b border-border pb-3 text-sm no-underline text-ink last:border-0"
                >
                  <span>{o.orderNumber} — {o.customerName}</span>
                  <span className="text-muted">{formatPrice(o.total)}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-sm border border-border bg-white p-6">
          <div className="mb-4 font-serif text-lg font-semibold">Low Stock</div>
          {lowStock.length === 0 ? (
            <div className="text-sm text-muted">Nothing low on stock.</div>
          ) : (
            <div className="flex flex-col gap-3">
              {lowStock.map((p) => (
                <Link
                  key={p.id}
                  href={`/admin/products/${p.id}/edit`}
                  className="flex items-center justify-between border-b border-border pb-3 text-sm no-underline text-ink last:border-0"
                >
                  <span>{p.name}</span>
                  <span className="text-red-600">{p.stock} left</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
