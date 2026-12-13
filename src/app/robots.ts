import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Kvitto- och avbrottssidor hör inte hemma i sökresultaten.
      disallow: ["/success", "/cancel", "/api/"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
