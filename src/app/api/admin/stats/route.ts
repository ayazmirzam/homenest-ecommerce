import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [productCount, categoryCount, orderCount, pendingOrders, unreadMessages, revenueAgg] =
    await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.contactMessage.count({ where: { isRead: false } }),
      prisma.order.aggregate({ _sum: { total: true }, where: { paymentStatus: "PAID" } }),
    ]);

  const lowStock = await prisma.product.findMany({
    where: { stock: { lte: 5 }, isActive: true },
    orderBy: { stock: "asc" },
    take: 5,
    select: { id: true, name: true, stock: true },
  });

  return NextResponse.json({
    productCount,
    categoryCount,
    orderCount,
    pendingOrders,
    unreadMessages,
    revenue: revenueAgg._sum.total || 0,
    lowStock,
  });
}
