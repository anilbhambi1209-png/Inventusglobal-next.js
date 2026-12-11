import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { buildBreadcrumbSchema } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Contact Us | Free Growth Audit - Inventus Global Navi Mumbai",
  description:
    `Book a free growth consultation or visit Inventus Global at ${siteConfig.address.full}. Call ${siteConfig.contact.primaryPhone} for Google Ads, SEO, and Next.js development.`,
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Inventus Global | Navi Mumbai Growth Agency",
    description:
      `Connect with Inventus Global at ${siteConfig.address.locality} for performance marketing, SEO, and custom Next.js web platforms.`,
    url: "/contact",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      {children}
    </>
  );
}
