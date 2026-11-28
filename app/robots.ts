import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const sitemap = absoluteUrl("/sitemap.xml");
  // Previews and local builds must never be indexed; only the production deployment opens up.
  if (process.env.VERCEL_ENV !== "production") return { rules: { userAgent: "*", disallow: "/" }, sitemap };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/studio"] }, sitemap };
}
