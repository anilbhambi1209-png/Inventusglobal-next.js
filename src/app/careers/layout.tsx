import type { Metadata } from "next";
import { buildBreadcrumbSchema } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Careers at Inventus Global | Join Our Navi Mumbai Growth Team",
  description:
    "Explore open roles in Google Ads PPC, SEO, Meta performance marketing, and Next.js web development at Inventus Global in Juinagar, Navi Mumbai.",
  alternates: {
    canonical: "/careers",
  },
  openGraph: {
    title: "Careers at Inventus Global | Navi Mumbai",
    description:
      "Build high-ROAS marketing campaigns and sub-second Next.js web apps with Inventus Global.",
    url: "/careers",
  },
};

export default function CareersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Careers", path: "/careers" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      {children}
    </>
  );
}
