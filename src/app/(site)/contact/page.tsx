import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ContactForm } from "@/components/site/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the HomeNest team.",
};

export default async function ContactPage() {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "main" } });

  return (
    <div className="mx-auto grid max-w-5xl gap-16 px-6 py-20 sm:px-10 lg:grid-cols-2">
      <div>
        <div className="mb-5 text-[13px] tracking-[0.24em] text-sage uppercase">Get in Touch</div>
        <h1 className="mb-6 font-serif text-4xl font-semibold leading-tight">We&apos;d love to hear from you.</h1>
        <p className="mb-10 max-w-sm text-[15px] leading-relaxed text-muted">
          Questions about an order, a product, or a return — our team typically replies within one business day.
        </p>
        <div className="flex flex-col gap-5">
          <div>
            <div className="mb-1.5 text-xs tracking-wider text-muted uppercase">Email</div>
            <div className="text-[15px]">{settings?.contactEmail || "hello@homenest.com"}</div>
          </div>
          <div>
            <div className="mb-1.5 text-xs tracking-wider text-muted uppercase">Hours</div>
            <div className="text-[15px]">{settings?.contactHours || "Mon – Fri, 9am – 6pm"}</div>
          </div>
          <div>
            <div className="mb-1.5 text-xs tracking-wider text-muted uppercase">Shipping &amp; Returns</div>
            <div className="text-[15px]">{settings?.shippingReturnsText || "Free shipping on all orders. 30-day returns."}</div>
          </div>
        </div>
      </div>
      <ContactForm />
    </div>
  );
}
