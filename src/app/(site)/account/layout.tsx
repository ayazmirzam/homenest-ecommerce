import { AccountNav } from "@/components/site/account-nav";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-14 sm:px-10">
      <h1 className="mb-8 font-serif text-3xl font-semibold">My Account</h1>
      <AccountNav />
      {children}
    </div>
  );
}
