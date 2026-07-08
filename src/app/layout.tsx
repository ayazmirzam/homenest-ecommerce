import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { prisma } from "@/lib/prisma";
import { CartProvider } from "@/components/site/cart-context";
import { SessionProvider } from "@/components/session-provider";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  weight: ["500", "600", "700"],
  subsets: ["latin"],
});

const jost = Jost({
  variable: "--font-jost",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "main" } }).catch(() => null);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings?.metaTitle || "HomeNest",
      template: `%s | ${settings?.siteName || "HomeNest"}`,
    },
    description: settings?.metaDescription || "Home organization and storage, delivered.",
    openGraph: {
      title: settings?.metaTitle || "HomeNest",
      description: settings?.metaDescription || "",
      images: settings?.ogImageUrl ? [settings.ogImageUrl] : [],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "main" } }).catch(() => null);
  const gaId = settings?.gaId || process.env.NEXT_PUBLIC_GA_ID;
  const adsenseId = settings?.adsenseClientId || process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable} h-full`}>
      <body className="min-h-full flex flex-col font-sans bg-cream text-ink antialiased">
        <SessionProvider>
          <CartProvider>{children}</CartProvider>
        </SessionProvider>

        {gaId ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        ) : null}

        {adsenseId ? (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
