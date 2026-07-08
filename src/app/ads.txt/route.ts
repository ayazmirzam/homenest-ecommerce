import { prisma } from "@/lib/prisma";

export async function GET() {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "main" } }).catch(() => null);
  const content = settings?.adsTxtContent || "";

  return new Response(content, {
    headers: { "Content-Type": "text/plain" },
  });
}
