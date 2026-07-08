import { auth } from "@/auth";
import { Sidebar } from "@/components/admin/sidebar";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar userName={session?.user?.email} />
      <div className="flex-1 overflow-x-auto p-8">{children}</div>
    </div>
  );
}
