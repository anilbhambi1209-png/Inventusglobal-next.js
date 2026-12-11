import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import FloatingSocialBar from "@/components/FloatingSocialBar";

export const metadata: Metadata = {
  title: "Inventus Global | Digital Marketing & Growth Agency",
  description:
    "Data-driven digital marketing, Google PPC campaigns, ROI-focused organic SEO, and web development in Navi Mumbai.",
  openGraph: {
    title: "Inventus Global | Digital Marketing & Growth Agency",
    description:
      "Data-driven digital marketing, Google PPC campaigns, ROI-focused organic SEO, and web development in Navi Mumbai.",
    url: "https://inventusglobal.com",
    siteName: "Inventus Global",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Inventus Global",
    image: "https://inventusglobal.com/inventus-logo.png",
    "@id": "https://inventusglobal.com",
    url: "https://inventusglobal.com",
    telephone: "+91 99876 82853",
    email: "info@inventusglobal.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Office No 306, Ellora, Plot No 08, Sector 11, Opposite Juinagar Railway Station",
      addressLocality: "Juinagar, Navi Mumbai",
      addressRegion: "Maharashtra",
      postalCode: "400704",
      addressCountry: "IN",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
      ],
      opens: "10:00",
      closes: "19:30"
    },
    sameAs: [
      "https://www.instagram.com/globalinventus/",
      "https://www.facebook.com/people/Inventus-Global/61591748107195/",
      "https://www.linkedin.com/company/inventusglobal"
    ]
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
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
