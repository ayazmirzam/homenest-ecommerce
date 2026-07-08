import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bannerSchema } from "@/lib/validators";

export async function GET() {
  const banners = await prisma.banner.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json({ banners });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = bannerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid banner data", issues: parsed.error.flatten() }, { status: 400 });
  }
  const banner = await prisma.banner.create({ data: parsed.data });
  return NextResponse.json({ banner }, { status: 201 });
}
