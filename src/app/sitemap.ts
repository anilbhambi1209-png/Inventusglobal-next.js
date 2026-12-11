import type { MetadataRoute } from "next";
import type { RowDataPacket } from "mysql2";
import pool from "@/lib/db";
import { siteConfig } from "@/config/site";
import { getAllBlogs } from "@/utils/blogStore";
import { getAllServices } from "@/data/services";
import { getAllCaseStudies } from "@/data/case-studies";
import { getAllLocations } from "@/data/locations";

export const revalidate = 1800; // Refresh sitemap at most every 30 minutes (or immediately via revalidatePath)

interface DbBlogRow extends RowDataPacket {
  slug: string;
  published_at?: string | Date | null;
  updated_at?: string | Date | null;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url;

  // Merge database-published blogs with static fallback blogs, deduplicated by slug
  const blogMap = new Map<string, Date>();

  for (const blog of getAllBlogs()) {
    blogMap.set(blog.slug, new Date(blog.publishedAt || Date.now()));
  }

  try {
    const [rows] = await pool.query<DbBlogRow[]>(
      `SELECT slug, updated_at, published_at FROM blogs WHERE is_published = 1`
    );
    for (const row of rows || []) {
      if (row.slug) {
        const lastMod = new Date(row.updated_at || row.published_at || Date.now());
        blogMap.set(row.slug, lastMod);
      }
    }
  } catch {
    // Static fallback already populated in blogMap
  }

  const blogUrls: MetadataRoute.Sitemap = Array.from(blogMap.entries()).map(
    ([slug, lastModified]) => ({
      url: `${baseUrl}/blog/${slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })
  );

  // Service landing pages dynamic URLs
  const services = getAllServices();
  const serviceUrls: MetadataRoute.Sitemap = services.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  // Case study deep-dives dynamic URLs
  const caseStudies = getAllCaseStudies();
  const caseStudyUrls: MetadataRoute.Sitemap = caseStudies.map((study) => ({
    url: `${baseUrl}/case-studies/${study.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  // Regional geo-landing pages
  const locations = getAllLocations();
  const locationUrls: MetadataRoute.Sitemap = locations.map((loc) => ({
    url: `${baseUrl}/locations/${loc.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/locations`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/case-studies`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/why-us`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/careers`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...serviceUrls,
    ...locationUrls,
    ...caseStudyUrls,
    ...blogUrls,
  ];
}
