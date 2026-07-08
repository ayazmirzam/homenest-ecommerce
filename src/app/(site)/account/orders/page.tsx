import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export default async function AccountOrdersPage() {
  const session = await auth();
  if (!session || session.user.role !== "CUSTOMER") redirect("/login");

  const orders = await prisma.order.findMany({
    where: { customerId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  if (orders.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-[15px] text-muted">You haven&apos;t placed any orders yet.</p>
        <Link href="/shop" className="border-b border-terracotta text-sm no-underline">
          Start shopping →
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {orders.map((order) => (
        <div key={order.id} className="rounded-sm border border-border bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">{order.orderNumber}</div>
              <div className="text-xs text-muted">{order.createdAt.toLocaleDateString()}</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium">{formatPrice(order.total)}</div>
              <div className="text-xs text-muted">{order.status}</div>
            </div>
          </div>
          <div className="flex flex-col gap-1 border-t border-border pt-3 text-sm text-muted">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between">
                <span>{item.productName} × {item.qty}</span>
                <span>{formatPrice(item.subtotal)}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
