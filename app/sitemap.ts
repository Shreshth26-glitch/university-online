import type { MetadataRoute } from "next";
import siteData from "@/data/site.json";
import programsData from "@/data/programs.json";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteData.site.url.replace(/\/$/, "");
  const now = new Date();

  const programEntries: MetadataRoute.Sitemap = programsData.programs.map(
    (program) => ({
      url: `${baseUrl}/programs/${program.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    })
  );

  return [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/programs`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...programEntries,
  ];
}
