import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AccountProfileForm } from "@/components/site/account-profile-form";
import { AddressBook } from "@/components/site/address-book";

export default async function AccountPage() {
  const session = await auth();
  if (!session || session.user.role !== "CUSTOMER") redirect("/login");

  const [customer, addresses] = await Promise.all([
    prisma.customer.findUnique({ where: { id: session.user.id } }),
    prisma.address.findMany({
      where: { customerId: session.user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  if (!customer) redirect("/login");

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <div className="mb-4 font-serif text-lg font-semibold">Profile</div>
        <AccountProfileForm email={customer.email} initialName={customer.name} initialPhone={customer.phone} />
      </div>
      <AddressBook initial={addresses} />
    </div>
  );
}
