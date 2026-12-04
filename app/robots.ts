import type { MetadataRoute } from "next";
import siteData from "@/data/site.json";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = siteData.site.url.replace(/\/$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
