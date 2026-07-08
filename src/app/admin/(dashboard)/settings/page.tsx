import { prisma } from "@/lib/prisma";
import { SettingsForm } from "@/components/admin/settings-form";

export default async function AdminSettingsPage() {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "main" } });

  return (
    <div>
      <h1 className="mb-8 font-serif text-3xl font-semibold text-ink">Site Settings</h1>
      <SettingsForm initial={settings} />
    </div>
  );
}
