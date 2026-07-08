import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || undefined;
  const q = searchParams.get("q") || undefined;
  const featured = searchParams.get("featured");
  const idsParam = searchParams.get("ids");
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(48, Math.max(1, Number(searchParams.get("limit") || 24)));

  const where: Record<string, unknown> = { isActive: true };

  if (idsParam) {
    const ids = idsParam.split(",").filter(Boolean);
    where.id = { in: ids };
  }
  if (category) {
    where.category = { slug: category };
  }
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }
  if (featured === "true") {
    where.isFeatured = true;
  }

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: "desc" },
      skip: idsParam ? undefined : (page - 1) * limit,
      take: idsParam ? undefined : limit,
    }),
    prisma.product.count({ where }),
  ]);

  return NextResponse.json({
    items,
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / limit)),
  });
}
