import { prisma } from "@/lib/prisma";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "main" } }).catch(() => null);

  return (
    <div className="flex min-h-screen flex-col">
      <Header siteName={settings?.siteName || "HomeNest"} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
