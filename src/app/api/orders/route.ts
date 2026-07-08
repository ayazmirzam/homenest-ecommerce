import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/lib/validators";
import { generateOrderNumber } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid order data", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const session = await auth();
  const customerId = session?.user?.role === "CUSTOMER" ? session.user.id : null;

  try {
    const order = await prisma.$transaction(async (tx) => {
      const productIds = data.items.map((i) => i.productId);
      const products = await tx.product.findMany({
        where: { id: { in: productIds }, isActive: true },
      });

      const lineItems = data.items.map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) {
          throw new Error(`Product ${item.productId} is no longer available`);
        }
        if (product.stock < item.qty) {
          throw new Error(`Not enough stock for ${product.name}`);
        }
        return {
          productId: product.id,
          productName: product.name,
          price: product.price,
          qty: item.qty,
          subtotal: product.price * item.qty,
        };
      });

      const subtotal = lineItems.reduce((sum, i) => sum + i.subtotal, 0);
      const shipping = 0; // free shipping site-wide, matches storefront copy
      const total = subtotal + shipping;

      const created = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          customerId,
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
          address: data.address,
          city: data.city,
          zip: data.zip,
          country: data.country,
          subtotal,
          shipping,
          total,
          notes: data.notes,
          items: { create: lineItems },
        },
        include: { items: true },
      });

      for (const item of lineItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.qty } },
        });
      }

      return created;
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not place order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
