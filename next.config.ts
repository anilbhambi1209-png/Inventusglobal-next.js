import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "www.inventusglobal.com",
      },
      {
        protocol: "https",
        hostname: "inventusglobal.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/services/nextjs-web-development",
        destination: "/services/web-development",
        permanent: true,
      },
      {
        source: "/services/meta-ads-instagram",
        destination: "/services/meta-ads",
        permanent: true,
      },
      {
        source: "/services/social-media-content",
        destination: "/services/social-media-growth",
        permanent: true,
      },
      {
        source: "/services/linkedin-b2b-marketing",
        destination: "/services/google-ads-ppc",
        permanent: true,
      },
      {
        source: "/services/ai-search-optimization",
        destination: "/services/search-engine-optimization",
        permanent: true,
      },
      {
        source: "/services/digital-pr",
        destination: "/services/content-marketing",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
