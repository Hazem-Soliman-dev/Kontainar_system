const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://hadoola.com";

/**
 * Robots.txt configuration for SEO
 */
export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/my-account/",
          "/checkout/",
          "/cart/",
          "/_next/",
          "/private/",
        ],
      },
      // Googlebot specific rules
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: ["/api/", "/_next/"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
