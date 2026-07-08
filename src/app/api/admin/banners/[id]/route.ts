import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bannerSchema } from "@/lib/validators";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = bannerSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid banner data", issues: parsed.error.flatten() }, { status: 400 });
  }
  const banner = await prisma.banner.update({ where: { id }, data: parsed.data }).catch(() => null);
  if (!banner) return NextResponse.json({ error: "Banner not found" }, { status: 404 });
  return NextResponse.json({ banner });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.banner.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
