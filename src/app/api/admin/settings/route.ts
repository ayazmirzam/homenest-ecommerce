import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { siteSettingSchema } from "@/lib/validators";

export async function GET() {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "main" } });
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = siteSettingSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings", issues: parsed.error.flatten() }, { status: 400 });
  }
  const settings = await prisma.siteSetting.upsert({
    where: { id: "main" },
    update: parsed.data,
    create: { id: "main", ...parsed.data },
  });
  return NextResponse.json({ settings });
}
