import Link from "next/link";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order } = await searchParams;

  return (
    <div className="mx-auto max-w-xl px-6 py-32 text-center sm:px-10">
      <div className="mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-full bg-sage">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M5 13 L10 18 L19 7" stroke="#f7f4ef" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h1 className="mb-4 font-serif text-3xl font-semibold">Order confirmed</h1>
      <p className="mb-2 text-[15px] leading-relaxed text-muted">
        Thank you for your order{order ? ` — reference ${order}` : ""}.
      </p>
      <p className="mb-8 text-[15px] leading-relaxed text-muted">
        We&apos;ll email you a confirmation shortly. Payment is collected on delivery for now.
      </p>
      <Link href="/" className="inline-block bg-ink px-9 py-4 text-sm tracking-wide text-cream no-underline">
        Back to Home
      </Link>
    </div>
  );
}
