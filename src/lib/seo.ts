import { siteConfig } from "@/config/site";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Builds the global Organization, LocalBusiness (ProfessionalService), and WebSite JSON-LD graph.
 */
export function buildGlobalSchema() {
  const orgId = `${siteConfig.url}/#organization`;
  const localBusinessId = `${siteConfig.url}/#localbusiness`;
  const websiteId = `${siteConfig.url}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: siteConfig.name,
        legalName: siteConfig.legalName,
        url: siteConfig.url,
        logo: {
          "@type": "ImageObject",
          url: siteConfig.ogImage,
        },
        sameAs: [
          siteConfig.socials.instagram,
          siteConfig.socials.facebook,
          siteConfig.socials.linkedin,
        ],
        contactPoint: {
          "@type": "ContactPoint",
          telephone: siteConfig.contact.primaryPhone,
          contactType: "customer service",
          email: siteConfig.contact.email,
          areaServed: ["IN", "AE", "US", "GB"],
          availableLanguage: ["English", "Hindi", "Marathi"],
        },
      },
      {
        "@type": ["ProfessionalService", "LocalBusiness"],
        "@id": localBusinessId,
        name: siteConfig.name,
        image: siteConfig.ogImage,
        url: siteConfig.url,
        telephone: siteConfig.contact.primaryPhone,
        email: siteConfig.contact.email,
        parentOrganization: { "@id": orgId },
        address: {
          "@type": "PostalAddress",
          streetAddress: `${siteConfig.address.office}, ${siteConfig.address.landmark}`,
          addressLocality: siteConfig.address.locality,
          addressRegion: siteConfig.address.region,
          postalCode: siteConfig.address.postalCode,
          addressCountry: "IN",
        },
        areaServed: [
          { "@type": "City", name: "Navi Mumbai" },
          { "@type": "City", name: "Mumbai" },
          { "@type": "State", name: "Maharashtra" },
          { "@type": "Country", name: "India" },
        ],
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ],
          opens: "10:00",
          closes: "19:30",
        },
        sameAs: [
          siteConfig.socials.instagram,
          siteConfig.socials.facebook,
          siteConfig.socials.linkedin,
        ],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteConfig.url,
        name: siteConfig.name,
        description: siteConfig.description,
        publisher: { "@id": orgId },
        inLanguage: "en-IN",
      },
    ],
  };
}

/**
 * Builds BreadcrumbList structured data for inner pages.
 */
export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith("http") ? item.path : `${siteConfig.url}${item.path}`,
    })),
  };
}

/**
 * Builds FAQPage structured data when a page renders visible FAQs.
 */
export function buildFaqSchema(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/**
 * Builds Service structured data for service landing pages.
 */
export function buildServiceSchema(params: {
  name: string;
  description: string;
  slug: string;
  category: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: params.name,
    description: params.description,
    serviceType: params.category,
    url: `${siteConfig.url}/services/${params.slug}`,
    provider: {
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      url: siteConfig.url,
    },
    areaServed: [
      { "@type": "City", name: "Navi Mumbai" },
      { "@type": "City", name: "Mumbai" },
      { "@type": "Country", name: "India" },
    ],
  };
}

/**
 * Builds Article / BlogPosting structured data.
 */
export function buildArticleSchema(params: {
  type?: "BlogPosting" | "Article";
  headline: string;
  description: string;
  url: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  section?: string;
  keywords?: string[];
}) {
  const authorName = params.authorName || siteConfig.name;
  return {
    "@context": "https://schema.org",
    "@type": params.type || "BlogPosting",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": params.url,
    },
    headline: params.headline,
    description: params.description,
    image: params.image ? [params.image] : [siteConfig.ogImage],
    datePublished: params.datePublished,
    dateModified: params.dateModified || params.datePublished,
    author: {
      "@type": authorName === siteConfig.name ? "Organization" : "Person",
      name: authorName,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: siteConfig.ogImage,
      },
    },
    articleSection: params.section,
    keywords: params.keywords?.length ? params.keywords.join(", ") : undefined,
  };
}

/**
 * Builds ItemList structured data for hub pages (Services, Case Studies, Locations).
 */
export function buildItemListSchema(
  name: string,
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      url: item.url,
    })),
  };
}
