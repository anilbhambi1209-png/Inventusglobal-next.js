import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Inventus Global - Navi Mumbai Marketing Agency",
  description:
    "Learn about Inventus Global: our history at Ellora Fiesta, Juinagar, our leadership team, and our philosophy of revenue-driven digital growth.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Us | Inventus Global - Navi Mumbai Marketing Agency",
    description:
      "Learn about Inventus Global: our history at Ellora Fiesta, Juinagar, our leadership team, and our philosophy of revenue-driven digital growth.",
    url: "/about",
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
