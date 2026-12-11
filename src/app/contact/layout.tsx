import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { buildBreadcrumbSchema, buildFaqSchema } from "@/lib/seo";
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

const contactFaqs = [
  {
    question: "How quickly can you launch our marketing campaigns?",
    answer:
      "For Google Ads and Meta campaigns, we complete research, tracking setup, and ad copywriting within 5 to 7 business days. Custom Next.js web applications take 3 to 4 weeks.",
  },
  {
    question: "Do you require long-term lock-in contracts?",
    answer:
      "No. We operate on flexible monthly agreements with a simple 30-day notice period. We believe client retention should be earned every month through performance.",
  },
  {
    question: "How often will we receive performance updates?",
    answer:
      "You get 24/7 live access to a transparent Looker Studio dashboard, plus regular strategy calls with your dedicated growth architect to review qualified leads and ROAS.",
  },
  {
    question: "Can we visit your office for an in-person discussion?",
    answer: `Absolutely! We welcome clients to our corporate office at ${siteConfig.address.full}. Feel free to book an appointment or visit during business hours (Mon–Sat: 10:00 AM – 7:30 PM).`,
  },
];

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ]);
  const faqSchema = buildFaqSchema(contactFaqs);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />
      {children}
    </>
  );
}
