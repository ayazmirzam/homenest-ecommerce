import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { OrderStatusForm } from "@/components/admin/order-status-form";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();

  return (
    <div className="max-w-2xl">
      <h1 className="mb-2 font-serif text-3xl font-semibold text-ink">Order {order.orderNumber}</h1>
      <p className="mb-8 text-sm text-muted">Placed {order.createdAt.toLocaleString()}</p>

      <div className="mb-8 rounded-sm border border-border bg-white p-6">
        <div className="mb-4 font-serif text-lg font-semibold">Update Status</div>
        <OrderStatusForm orderId={order.id} status={order.status} paymentStatus={order.paymentStatus} />
      </div>

      <div className="mb-8 grid grid-cols-2 gap-8 rounded-sm border border-border bg-white p-6">
        <div>
          <div className="mb-2 text-xs tracking-wide text-muted uppercase">Customer</div>
          <div className="text-sm">{order.customerName}</div>
          <div className="text-sm text-muted">{order.customerEmail}</div>
          {order.customerPhone && <div className="text-sm text-muted">{order.customerPhone}</div>}
        </div>
        <div>
          <div className="mb-2 text-xs tracking-wide text-muted uppercase">Shipping Address</div>
          <div className="text-sm">{order.address}</div>
          <div className="text-sm text-muted">{order.city}, {order.zip}</div>
          <div className="text-sm text-muted">{order.country}</div>
        </div>
      </div>

      <div className="rounded-sm border border-border bg-white p-6">
        <div className="mb-4 font-serif text-lg font-semibold">Items</div>
        <div className="flex flex-col gap-3">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between border-b border-border pb-3 text-sm last:border-0">
              <span>{item.productName} × {item.qty}</span>
              <span>{formatPrice(item.subtotal)}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-between border-t border-border pt-4 text-sm text-muted">
          <span>Subtotal</span><span>{formatPrice(order.subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm text-muted">
          <span>Shipping</span><span>{formatPrice(order.shipping)}</span>
        </div>
        <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-medium">
          <span>Total</span><span>{formatPrice(order.total)}</span>
        </div>
        {order.notes && (
          <div className="mt-4 border-t border-border pt-4 text-sm text-muted">Notes: {order.notes}</div>
        )}
      </div>
    </div>
  );
}
