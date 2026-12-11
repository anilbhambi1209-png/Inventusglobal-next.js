import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, ArrowRight, Globe, Sparkles } from "lucide-react";
import { getAllLocations } from "@/data/locations";
import { siteConfig } from "@/config/site";
import { buildBreadcrumbSchema, buildItemListSchema } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Badge from "@/components/ui/Badge";
import Container from "@/components/ui/Container";
import BottomCtaSection from "@/components/sections/BottomCtaSection";

export const metadata: Metadata = {
  title: "Areas We Serve | Navi Mumbai, Mumbai, India & Global - Inventus Global",
  description:
    "Explore Inventus Global's regional digital marketing hubs across Navi Mumbai (Juinagar, Vashi, Kharghar, CBD Belapur), Thane, and Mumbai—plus pan-India & global campaigns.",
  alternates: {
    canonical: "/locations",
  },
  openGraph: {
    title: "Areas We Serve | Inventus Global Digital Marketing Agency",
    description:
      "Headquartered in Juinagar, Navi Mumbai—serving businesses across Vashi, Kharghar, Belapur, Thane, Mumbai, India, and global markets.",
    url: `${siteConfig.url}/locations`,
  },
};

export default function LocationsHubPage() {
  const locations = getAllLocations();
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Locations", path: "/locations" },
  ]);
  const itemListSchema = buildItemListSchema(
    "Inventus Global Service Locations",
    locations.map((loc) => ({
      name: loc.title,
      url: `${siteConfig.url}/locations/${loc.slug}`,
    }))
  );

  return (
    <div>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={itemListSchema} />

      {/* Header */}
      <section
        style={{
          background: "linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)",
          padding: "72px 0 48px",
          borderBottom: "1px solid var(--border-light)",
        }}
      >
        <Container>
          <div style={{ maxWidth: "820px" }}>
            <Badge variant="primary" style={{ marginBottom: "14px" }}>
              <Globe size={12} />
              <span>Regional Roots, Global Execution</span>
            </Badge>
            <h1
              style={{
                fontSize: "clamp(2.2rem, 4.5vw, 3.4rem)",
                fontWeight: 900,
                color: "var(--text-heading)",
                lineHeight: 1.15,
                marginBottom: "16px",
                letterSpacing: "-0.5px",
              }}
            >
              Digital Marketing Hubs Across{" "}
              <span className="gradient-text">Navi Mumbai, Mumbai &amp; Beyond.</span>
            </h1>
            <p
              style={{
                fontSize: "1.1rem",
                color: "var(--text-body)",
                lineHeight: 1.75,
                margin: 0,
              }}
            >
              Headquartered at {siteConfig.address.full}, our team works face-to-face with regional growth leaders across Mumbai MMR and remotely with ambitious D2C, SaaS, and enterprise brands worldwide.
            </p>
          </div>
        </Container>
      </section>

      {/* Locations Grid */}
      <section style={{ padding: "72px 0", background: "#ffffff" }}>
        <Container>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: "24px",
            }}
          >
            {locations.map((loc) => (
              <div
                key={loc.slug}
                style={{
                  background: "#ffffff",
                  border: "1px solid var(--border-light)",
                  borderRadius: "var(--radius-lg)",
                  padding: "28px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      color: "var(--primary)",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.6px",
                      marginBottom: "10px",
                    }}
                  >
                    <MapPin size={15} />
                    <span>
                      {loc.city}, {loc.region}
                    </span>
                  </div>

                  <h2
                    style={{
                      fontSize: "1.3rem",
                      fontWeight: 800,
                      color: "var(--text-heading)",
                      marginBottom: "10px",
                      lineHeight: 1.3,
                    }}
                  >
                    {loc.title}
                  </h2>

                  <p
                    style={{
                      fontSize: "0.92rem",
                      color: "var(--text-body)",
                      lineHeight: 1.65,
                      marginBottom: "20px",
                    }}
                  >
                    {loc.heroSub}
                  </p>
                </div>

                <Link
                  href={`/locations/${loc.slug}`}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    color: "var(--primary)",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    paddingTop: "14px",
                    borderTop: "1px solid var(--border-hairline)",
                  }}
                >
                  <span>Explore {loc.city} Marketing Services</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: "48px",
              padding: "28px 32px",
              borderRadius: "var(--radius-lg)",
              background: "#f8fafc",
              border: "1px solid var(--border-light)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "20px",
            }}
          >
            <div style={{ maxWidth: "680px" }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  color: "var(--primary)",
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  marginBottom: "6px",
                }}
              >
                <Sparkles size={14} />
                <span>PAN-INDIA &amp; GLOBAL REMOTE DELIVERY</span>
              </div>
              <h2
                style={{
                  fontSize: "1.3rem",
                  fontWeight: 800,
                  color: "var(--text-heading)",
                  marginBottom: "6px",
                }}
              >
                Operating Outside Mumbai? We Scale Brands Globally.
              </h2>
              <p
                style={{
                  fontSize: "0.94rem",
                  color: "var(--text-body)",
                  margin: 0,
                  lineHeight: 1.6,
                }}
              >
                From Delhi NCR, Bengaluru, and Pune to Dubai (UAE), the US, and the UK, our remote performance squads plug straight into your Slack, CRM, and Looker Studio dashboards.
              </p>
            </div>
            <Link href="/contact" className="btn-primary">
              <span>Book Remote Strategy Audit</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </Container>
      </section>

      <BottomCtaSection
        eyebrow="Regional & Global Growth"
        title="Ready to Dominate Your Local & National Market?"
        subtitle="Connect with our strategists at Ellora Fiesta, Juinagar or book a virtual audit from anywhere in the world."
      />
    </div>
  );
}
