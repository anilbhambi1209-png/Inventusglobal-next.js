import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import type { RowDataPacket } from 'mysql2';
import sanitizeHtml from 'sanitize-html';
import ReadingProgress from '@/components/ReadingProgress';
import TableOfContents from '@/components/TableOfContents';
import ShareButtons from '@/components/ShareButtons';
import { TableOfContentItem } from '@/types/blog';
import { ArrowLeft, Calendar, Clock, Sparkles } from 'lucide-react';

import { getAllBlogs, getBlogBySlug } from '@/utils/blogStore';
import { getAllServices } from '@/data/services';
import { siteConfig } from '@/config/site';
import { buildArticleSchema, buildBreadcrumbSchema } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';

interface Props {
  params: Promise<{ slug: string }>;
}

export const revalidate = 1800; // 30-minute ISR edge caching for high performance

export async function generateStaticParams() {
  const slugSet = new Set<string>(getAllBlogs().map((b) => b.slug));
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT slug FROM blogs WHERE is_published = 1'
    );
    for (const row of rows || []) {
      if (row.slug) slugSet.add(String(row.slug));
    }
  } catch {
    // Fallback to static slugs only
  }
  return Array.from(slugSet).map((slug) => ({ slug }));
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Parses HTML or markdown headings (h2, h3) to auto-generate the Table of Contents
 * and injects corresponding `id` attributes into the HTML.
 */
function processContentWithToc(rawHtml: string): {
  html: string;
  toc: TableOfContentItem[];
} {
  const toc: TableOfContentItem[] = [];

  // If content contains standard HTML headings (from TipTap)
  if (/<h[23][^>]*>/i.test(rawHtml)) {
    let headingCount = 0;
    const transformedHtml = rawHtml.replace(
      /<h([23])([^>]*)>(.*?)<\/h\1>/gi,
      (match, levelStr, existingAttrs, innerText) => {
        headingCount++;
        const level = parseInt(levelStr, 10);
        const plainText = innerText.replace(/<[^>]*>/g, '').trim();
        const id = slugify(plainText) || `section-${headingCount}`;

        toc.push({
          id,
          title: plainText,
          level,
        });

        // Strip existing id if present and inject our sanitized id
        const cleanAttrs = existingAttrs.replace(/\bid="[^"]*"/gi, '').trim();
        return `<h${level} id="${id}" ${cleanAttrs}>${innerText}</h${level}>`;
      }
    );

    return { html: transformedHtml, toc };
  }

  // Fallback for markdown-style ## and ### headings if any legacy post is stored
  const lines = rawHtml.split('\n');
  const processedLines: string[] = [];
  let headingCount = 0;

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('### ')) {
      headingCount++;
      const text = trimmed.replace('### ', '').trim();
      const id = slugify(text) || `section-${headingCount}`;
      toc.push({ id, title: text, level: 3 });
      processedLines.push(`<h3 id="${id}">${text}</h3>`);
    } else if (trimmed.startsWith('## ')) {
      headingCount++;
      const text = trimmed.replace('## ', '').trim();
      const id = slugify(text) || `section-${headingCount}`;
      toc.push({ id, title: text, level: 2 });
      processedLines.push(`<h2 id="${id}">${text}</h2>`);
    } else if (trimmed) {
      processedLines.push(`<p>${trimmed}</p>`);
    }
  });

  return { html: processedLines.join(''), toc };
}

async function getBlogBySlugFromDb(slug: string) {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM `blogs` WHERE slug = ? AND is_published = 1 LIMIT 1',
      [slug]
    );

    if (rows.length > 0) return rows[0];
  } catch (error) {
    console.error('Error fetching blog post by slug from MySQL, checking static fallback:', error);
  }

  // Resilient fallback to local blogStore so single blog pages never fail if DB is cold
  const staticBlog = getBlogBySlug(slug);
  if (!staticBlog) return null;

  return {
    id: staticBlog.id,
    slug: staticBlog.slug,
    title: staticBlog.title,
    excerpt: staticBlog.excerpt,
    content: staticBlog.content,
    cover_image: staticBlog.coverImage,
    category: staticBlog.category,
    tags: Array.isArray(staticBlog.tags) ? staticBlog.tags.join(', ') : staticBlog.tags,
    author_name: staticBlog.author?.name || 'Inventus Team',
    author_role: staticBlog.author?.role || 'Growth Specialist',
    author_avatar:
      staticBlog.author?.avatar ||
      '/images/placeholder-avatar.svg',
    reading_time: staticBlog.readingTime,
    published_at: staticBlog.publishedAt,
  } as any;
}

interface RelatedBlog {
  id: string | number;
  slug: string;
  title: string;
  excerpt?: string;
  cover_image?: string;
  category?: string;
  reading_time?: string;
  published_at?: string | Date;
}

async function getRelatedBlogs(currentSlug: string): Promise<RelatedBlog[]> {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, slug, title, excerpt, cover_image, category, reading_time, published_at
       FROM \`blogs\`
       WHERE slug != ? AND is_published = 1
       ORDER BY published_at DESC LIMIT 2`,
      [currentSlug]
    );
    if (rows && rows.length > 0) return rows as RelatedBlog[];
  } catch {
    // fallback below
  }

  return getAllBlogs()
    .filter((b) => b.slug !== currentSlug)
    .slice(0, 2)
    .map((b) => ({
      id: b.id,
      slug: b.slug,
      title: b.title,
      excerpt: b.excerpt,
      cover_image: b.coverImage,
      category: b.category,
      reading_time: b.readingTime,
      published_at: b.publishedAt,
    }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlugFromDb(slug);

  if (!blog) {
    return {
      title: 'Article Not Found | Inventus Global',
    };
  }

  const title = blog.meta_title || `${blog.title} | Inventus Global`;
  const description = blog.meta_description || blog.excerpt || blog.title;
  const canonicalUrl = blog.canonical_url || `${siteConfig.url}/blog/${blog.slug}`;
  const coverImage =
    blog.cover_image ||
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80';
  const keywords = blog.focus_keywords
    ? String(blog.focus_keywords).split(',').map((k: string) => k.trim()).filter(Boolean)
    : blog.tags
      ? String(blog.tags).split(',').map((t: string) => t.trim()).filter(Boolean)
      : undefined;

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: blog.meta_title || blog.title,
      description,
      url: canonicalUrl,
      type: 'article',
      publishedTime: blog.published_at
        ? new Date(blog.published_at).toISOString()
        : undefined,
      modifiedTime: blog.updated_at
        ? new Date(blog.updated_at).toISOString()
        : undefined,
      authors: [blog.author_name || 'Inventus Team'],
      images: [
        {
          url: coverImage,
          width: 1200,
          height: 630,
          alt: blog.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: blog.meta_title || blog.title,
      description,
      images: [coverImage],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  // Next.js 15: params is a Promise that must be awaited
  const { slug } = await params;
  const blog = await getBlogBySlugFromDb(slug);

  if (!blog) {
    notFound();
  }

  const relatedBlogs = await getRelatedBlogs(slug);

  // Process HTML with table of contents & id attributes
  const { html: processedContent, toc } = processContentWithToc(blog.content || '');

  // Sanitize HTML output for security while allowing rich elements
  const cleanHtml = sanitizeHtml(processedContent, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      'h1',
      'h2',
      'h3',
      'h4',
      'img',
      'code',
      'pre',
      'blockquote',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
    ]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      '*': ['id', 'class', 'style'],
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    },
  });

  const tagsList: string[] = blog.tags
    ? blog.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
    : [];

  const formattedDate = blog.published_at
    ? new Date(blog.published_at).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0];

  const postUrl = blog.canonical_url || `${siteConfig.url}/blog/${blog.slug}`;
  const articleSchema = buildArticleSchema({
    type: 'BlogPosting',
    headline: blog.title,
    description: blog.meta_description || blog.excerpt || blog.title,
    url: postUrl,
    image: blog.cover_image || undefined,
    datePublished: blog.published_at
      ? new Date(blog.published_at).toISOString()
      : undefined,
    dateModified: blog.updated_at
      ? new Date(blog.updated_at).toISOString()
      : undefined,
    authorName: blog.author_name || siteConfig.name,
    section: blog.category || undefined,
    keywords: tagsList,
  });
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: blog.title, path: `/blog/${blog.slug}` },
  ]);

  return (
    <div>
      <JsonLd data={articleSchema} />
      <JsonLd data={breadcrumbSchema} />
      <ReadingProgress />

      {/* Article Header */}
      <header className="article-header">
        <div className="container">
          <Link href="/blog" className="back-link">
            <ArrowLeft size={15} /> Back to All Guides
          </Link>

          <div>
            <span className="article-category">{blog.category}</span>
            <h1 className="article-title">{blog.title}</h1>
          </div>

          <div className="article-meta-bar">
            {/* Author info */}
            <div className="article-author-info">
              {blog.author_avatar && (
                <Image
                  src={blog.author_avatar}
                  alt={blog.author_name || 'Inventus Team'}
                  width={46}
                  height={46}
                  className="author-avatar-large"
                />
              )}
              <div>
                <div className="author-text-name">{blog.author_name || 'Inventus Team'}</div>
                <div className="author-text-role">{blog.author_role || 'Growth Specialist'}</div>
              </div>
            </div>

            {/* Date & Read time */}
            <div className="article-stats">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Calendar size={15} />
                {formattedDate}
              </span>
              <span>•</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Clock size={15} />
                {blog.reading_time || '5 min read'}
              </span>
            </div>
          </div>

          {/* Hero Cover Image */}
          {blog.cover_image && (
            <div className="article-hero-image-wrap">
              <Image
                src={blog.cover_image}
                alt={blog.title}
                width={1200}
                height={675}
                priority
                unoptimized
                className="article-hero-image"
              />
            </div>
          )}
        </div>
      </header>

      {/* Main Article Section with Table of Contents Layout */}
      <div className="container">
        <div className="article-layout">
          {/* Article Main Body (Left side) */}
          <article className="article-main">
            {/* Quick Summary Callout Box */}
            {blog.excerpt && (
              <div
                style={{
                  background: '#fffaf7',
                  border: '1px solid #fed7aa',
                  borderLeft: '4px solid var(--primary)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '20px 24px',
                  marginBottom: '32px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontWeight: 700,
                    color: 'var(--primary)',
                    marginBottom: '6px',
                    fontSize: '0.92rem',
                  }}
                >
                  <Sparkles size={16} />
                  <span>Quick Summary</span>
                </div>
                <p style={{ color: '#374151', fontSize: '1rem', margin: 0, lineHeight: '1.65' }}>
                  {blog.excerpt}
                </p>
              </div>
            )}

            {/* Render TipTap HTML output */}
            <div
              className="article-content"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />

            {/* Tags */}
            {tagsList.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  marginTop: '36px',
                }}
              >
                <span
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                  }}
                >
                  Topics:
                </span>
                {tagsList.map((tag, idx) => (
                  <span
                    key={idx}
                    style={{
                      background: '#f4f4f5',
                      color: '#374151',
                      border: '1px solid #e5e7eb',
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-xs)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Social Share Bar */}
            <ShareButtons title={blog.title} slug={blog.slug} />

            {/* Conversion CTA Block */}
            <div
              style={{
                marginTop: '44px',
                background: '#fafafa',
                border: '1px solid var(--border-light)',
                padding: '32px',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <span
                style={{
                  color: 'var(--primary)',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                }}
              >
                Inventus Global Marketing
              </span>
              <h2
                style={{
                  fontSize: '1.5rem',
                  fontWeight: 800,
                  margin: 0,
                  color: 'var(--text-heading)',
                  letterSpacing: '-0.3px',
                }}
              >
                Need Help Implementing These Strategies?
              </h2>
              <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.96rem', lineHeight: '1.6' }}>
                Schedule a complimentary 30-minute growth diagnostic session with our marketing architects.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                <Link
                  href="/contact"
                  className="btn-primary"
                  style={{ display: 'inline-flex', padding: '10px 22px' }}
                >
                  Book Free Strategy Consultation →
                </Link>
                <Link
                  href="/services"
                  style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary)' }}
                >
                  Explore All Services →
                </Link>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
                {getAllServices()
                  .slice(0, 4)
                  .map((srv) => (
                    <Link
                      key={srv.slug}
                      href={`/services/${srv.slug}`}
                      style={{
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        padding: '6px 12px',
                        borderRadius: '6px',
                        background: '#ffffff',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-heading)',
                      }}
                    >
                      {srv.shortTitle}
                    </Link>
                  ))}
              </div>
            </div>
          </article>

          {/* Right Sidebar: Sticky Table of Contents */}
          <aside className="article-sidebar">
            <div className="sticky-toc-wrapper">
              <TableOfContents items={toc} />
            </div>
          </aside>
        </div>
      </div>

      {/* Related Articles Section */}
      {relatedBlogs.length > 0 && (
        <section
          style={{
            background: '#fafafa',
            borderTop: '1px solid var(--border-hairline)',
            padding: '60px 0',
            marginTop: '80px',
          }}
        >
          <div className="container">
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '24px', color: 'var(--text-heading)' }}>
              Explore Related Publications
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
              {relatedBlogs.map((related) => (
                <article
                  key={related.id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid var(--border-hairline)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {related.cover_image && (
                    <Link href={`/blog/${related.slug}`}>
                      <Image
                        src={related.cover_image}
                        alt={related.title}
                        width={640}
                        height={360}
                        unoptimized
                        style={{ width: '100%', aspectRatio: '16 / 9', height: 'auto', objectFit: 'cover', display: 'block' }}
                      />
                    </Link>
                  )}
                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: 'var(--primary)',
                        textTransform: 'uppercase',
                        marginBottom: '8px',
                      }}
                    >
                      {related.category}
                    </span>
                    <Link href={`/blog/${related.slug}`} style={{ textDecoration: 'none' }}>
                      <h3
                        style={{
                          fontSize: '1.08rem',
                          fontWeight: 700,
                          color: 'var(--text-heading)',
                          margin: '0 0 8px',
                          lineHeight: '1.4',
                        }}
                      >
                        {related.title}
                      </h3>
                    </Link>
                    <p
                      style={{
                        color: 'var(--text-muted)',
                        fontSize: '0.88rem',
                        lineHeight: '1.5',
                        margin: '0 0 14px',
                        flex: 1,
                      }}
                    >
                      {related.excerpt}
                    </p>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {related.reading_time || '5 min read'}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
