import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  ArrowRight,
  CheckCircle2,
  Building2,
  HelpCircle,
  MessageCircle,
} from "lucide-react";
import { getAllLocations, getLocationBySlug } from "@/data/locations";
import { getServiceBySlug } from "@/data/services";
import { siteConfig } from "@/config/site";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildServiceSchema,
} from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import SectionHeader from "@/components/ui/SectionHeader";
import BottomCtaSection from "@/components/sections/BottomCtaSection";

interface LocationPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllLocations().map((loc) => ({ slug: loc.slug }));
}

export async function generateMetadata({
  params,
}: LocationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const location = getLocationBySlug(slug);

  if (!location) {
    return { title: "Location | Inventus Global" };
  }

  const canonicalUrl = `${siteConfig.url}/locations/${location.slug}`;

  return {
    title: location.metaTitle,
    description: location.metaDescription,
    keywords: [
      `Digital Marketing Agency in ${location.city}`,
      `SEO Services ${location.city}`,
      `Google Ads Agency ${location.city}`,
      `Web Development Company ${location.city}`,
      siteConfig.name,
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: location.metaTitle,
      description: location.metaDescription,
      url: canonicalUrl,
      type: "website",
      images: [{ url: siteConfig.ogImage, alt: location.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: location.metaTitle,
      description: location.metaDescription,
      images: [siteConfig.ogImage],
    },
  };
}

export default async function LocationDetailPage({ params }: LocationPageProps) {
  const { slug } = await params;
  const location = getLocationBySlug(slug);

  if (!location) {
    notFound();
  }

  const recommendedServices = location.recommendedServiceSlugs
    .map((s) => getServiceBySlug(s))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const siblingLocations = getAllLocations().filter(
    (loc) => loc.slug !== location.slug
  );

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Locations", path: "/locations" },
    { name: location.city, path: `/locations/${location.slug}` },
  ]);

  const serviceSchema = buildServiceSchema({
    name: location.title,
    description: location.metaDescription,
    slug: location.slug,
    category: `Digital Marketing in ${location.city}`,
  });

  const faqSchema =
    location.faqs.length > 0 ? buildFaqSchema(location.faqs) : null;

  return (
    <div>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={serviceSchema} />
      {faqSchema && <JsonLd data={faqSchema} />}

      {/* Hero Section */}
      <section
        style={{
          background: "linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)",
          padding: "72px 0 54px",
          borderBottom: "1px solid var(--border-light)",
        }}
      >
        <Container>
          <div style={{ maxWidth: "860px", margin: "0 auto", textAlign: "center" }}>
            <Badge variant="primary" style={{ marginBottom: "16px" }}>
              <MapPin size={12} />
              <span>
                {location.city}, {location.region}
              </span>
            </Badge>

            <h1
              style={{
                fontSize: "clamp(2.2rem, 4.5vw, 3.4rem)",
                fontWeight: 900,
                color: "var(--text-heading)",
                lineHeight: 1.15,
                marginBottom: "18px",
                letterSpacing: "-0.5px",
              }}
            >
              {location.heroHeadline}
            </h1>

            <p
              style={{
                fontSize: "1.08rem",
                color: "var(--text-body)",
                lineHeight: 1.75,
                marginBottom: "30px",
              }}
            >
              {location.heroSub}
            </p>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "14px",
                flexWrap: "wrap",
                marginBottom: "22px",
              }}
            >
              <Button
                href={siteConfig.contact.whatsappLink(
                  `Hi Inventus Global, we are looking for digital marketing support in ${location.city}.`
                )}
                external
                variant="whatsapp"
                size="lg"
              >
                <MessageCircle size={17} />
                <span>WhatsApp Our Team</span>
              </Button>
              <Button href="/contact" variant="primary" size="lg">
                <span>Get Free {location.city} Audit</span>
                <ArrowRight size={16} />
              </Button>
            </div>

            <div style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
              ✓ {location.distanceFromHq} • ✓ 4-Hour Response Guarantee • ✓ Zero Lock-In Contracts
            </div>
          </div>
        </Container>
      </section>

      {/* Local Market Strategy & Industries */}
      <section style={{ padding: "72px 0", background: "#ffffff" }}>
        <Container>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "36px",
              alignItems: "start",
            }}
          >
            <div>
              <span className="section-tag">LOCAL MARKET STRATEGY</span>
              <h2
                style={{
                  fontSize: "1.9rem",
                  fontWeight: 800,
                  color: "var(--text-heading)",
                  margin: "8px 0 16px",
                }}
              >
                Built for {location.city}&apos;s Competitive Landscape
              </h2>
              <p
                style={{
                  fontSize: "1rem",
                  color: "var(--text-body)",
                  lineHeight: 1.75,
                  marginBottom: "24px",
                }}
              >
                {location.localOverview}
              </p>

              <h3
                style={{
                  fontSize: "1.05rem",
                  fontWeight: 800,
                  color: "var(--text-heading)",
                  marginBottom: "12px",
                }}
              >
                Commercial Zones We Cover in {location.city}:
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {location.landmarksServed.map((landmark) => (
                  <div
                    key={landmark}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      fontSize: "0.94rem",
                      color: "var(--text-heading)",
                      fontWeight: 600,
                    }}
                  >
                    <MapPin size={15} style={{ color: "var(--primary)", flexShrink: 0 }} />
                    <span>{landmark}</span>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                background: "#f8fafc",
                border: "1px solid var(--border-light)",
                borderRadius: "var(--radius-lg)",
                padding: "32px",
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  color: "var(--primary)",
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  textTransform: "uppercase",
                  marginBottom: "10px",
                }}
              >
                <Building2 size={15} />
                <span>Key Industries We Scale</span>
              </div>
              <h2
                style={{
                  fontSize: "1.4rem",
                  fontWeight: 800,
                  color: "var(--text-heading)",
                  marginBottom: "18px",
                }}
              >
                {location.city} Sectors Generating Top ROAS
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {location.industries.map((ind) => (
                  <div
                    key={ind}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "12px",
                      background: "#ffffff",
                      padding: "14px 16px",
                      borderRadius: "8px",
                      border: "1px solid var(--border-light)",
                    }}
                  >
                    <CheckCircle2
                      size={18}
                      style={{ color: "#16a34a", flexShrink: 0, marginTop: "2px" }}
                    />
                    <span
                      style={{
                        fontSize: "0.94rem",
                        fontWeight: 600,
                        color: "var(--text-heading)",
                      }}
                    >
                      {ind}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Recommended Services in This Region */}
      <section
        style={{
          padding: "72px 0",
          background: "#f8fafc",
          borderTop: "1px solid var(--border-light)",
          borderBottom: "1px solid var(--border-light)",
        }}
      >
        <Container>
          <SectionHeader
            eyebrow={`Services in ${location.city}`}
            title={`Core Growth Solutions for ${location.city} Businesses`}
            accentWord={location.city}
          />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "22px",
            }}
          >
            {recommendedServices.map((srv) => (
              <Link
                key={srv.slug}
                href={`/services/${srv.slug}`}
                style={{
                  background: "#ffffff",
                  border: "1px solid var(--border-light)",
                  borderRadius: "var(--radius-lg)",
                  padding: "24px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <span
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 800,
                      color: "var(--primary)",
                      textTransform: "uppercase",
                      display: "block",
                      marginBottom: "8px",
                    }}
                  >
                    {srv.category}
                  </span>
                  <h3
                    style={{
                      fontSize: "1.12rem",
                      fontWeight: 800,
                      color: "var(--text-heading)",
                      marginBottom: "8px",
                    }}
                  >
                    {srv.title}
                  </h3>
                  <p
                    style={{
                      fontSize: "0.9rem",
                      color: "var(--text-body)",
                      lineHeight: 1.6,
                      marginBottom: "16px",
                    }}
                  >
                    {srv.shortDesc}
                  </p>
                </div>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    color: "var(--primary)",
                    fontWeight: 700,
                    fontSize: "0.88rem",
                  }}
                >
                  <span>Explore {srv.shortTitle}</span>
                  <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Location FAQs */}
      {location.faqs.length > 0 && (
        <section style={{ padding: "72px 0", background: "#ffffff" }}>
          <Container size="narrow">
            <SectionHeader
              eyebrow={`${location.city} FAQs`}
              eyebrowIcon={<HelpCircle size={14} />}
              title={`Questions From ${location.city} Clients`}
              accentWord="Clients"
            />
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {location.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  style={{
                    background: "#f8fafc",
                    border: "1px solid var(--border-light)",
                    borderRadius: "var(--radius-md)",
                    padding: "24px",
                  }}
                >
                  <h3
                    style={{
                      fontSize: "1.05rem",
                      fontWeight: 800,
                      color: "var(--text-heading)",
                      marginBottom: "8px",
                    }}
                  >
                    {faq.question}
                  </h3>
                  <p
                    style={{
                      fontSize: "0.92rem",
                      color: "var(--text-body)",
                      lineHeight: 1.7,
                      margin: 0,
                    }}
                  >
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Nearby Areas Internal Link Strip */}
      <section
        style={{
          padding: "40px 0",
          background: "#f8fafc",
          borderTop: "1px solid var(--border-light)",
        }}
      >
        <Container>
          <h2
            style={{
              fontSize: "1.15rem",
              fontWeight: 800,
              color: "var(--text-heading)",
              marginBottom: "14px",
            }}
          >
            Other Regions Served Across Mumbai MMR &amp; India
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {siblingLocations.map((loc) => (
              <Link
                key={loc.slug}
                href={`/locations/${loc.slug}`}
                style={{
                  padding: "8px 14px",
                  borderRadius: "999px",
                  background: "#ffffff",
                  border: "1px solid var(--border-light)",
                  fontSize: "0.86rem",
                  fontWeight: 600,
                  color: "var(--text-heading)",
                }}
              >
                Digital Marketing in {loc.city}
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <BottomCtaSection
        eyebrow={`Scale in ${location.city}`}
        title={`Ready to Grow Your Business in ${location.city}?`}
        subtitle={`Book a free strategy session with our senior growth architects in Juinagar to map your ${location.city} acquisition funnel.`}
      />
    </div>
  );
}
