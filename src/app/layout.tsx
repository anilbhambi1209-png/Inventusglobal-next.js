import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import FloatingSocialBar from "@/components/FloatingSocialBar";
import JsonLd from "@/components/JsonLd";
import { siteConfig } from "@/config/site";
import { buildGlobalSchema } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | Digital Marketing & Growth Agency Navi Mumbai`,
    template: "%s",
  },
  description: siteConfig.description,
  keywords: [
    "Digital Marketing Agency Navi Mumbai",
    "PPC Agency Juinagar",
    "Google Ads Agency Navi Mumbai",
    "SEO Services Navi Mumbai",
    "Next.js Web Development India",
    "Performance Marketing Agency",
    "Inventus Global",
  ],
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — ${siteConfig.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const globalSchema = buildGlobalSchema();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <JsonLd data={globalSchema} />
      </head>
      <body suppressHydrationWarning>
        <Script
          src={`https://www.googletagmanager.com/gtm.js?id=${process.env.NEXT_PUBLIC_GA_ID || "G-2SKGERD5EQ"}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${process.env.NEXT_PUBLIC_GA_ID || "G-2SKGERD5EQ"}');
          `}
        </Script>
        <Header />
        <main style={{ flex: 1 }}>{children}</main>
        <Footer />
        <FloatingSocialBar />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
