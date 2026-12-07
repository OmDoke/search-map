import type { MetadataRoute } from "next";
import { placeViews, snapshot } from "@/lib/data";
import { guides } from "@/lib/guides";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = snapshot.generatedAt;
  return [
    { url: SITE_URL, lastModified, changeFrequency: "hourly", priority: 1 },
    { url: `${SITE_URL}/weekend`, lastModified, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/guides`, lastModified, changeFrequency: "daily", priority: 0.8 },
    ...guides.map((g) => ({ url: `${SITE_URL}/guides/${g.slug}`, lastModified, changeFrequency: "daily" as const, priority: 0.8 })),
    ...placeViews.map((p) => ({ url: `${SITE_URL}/place/${p.slug}`, lastModified, changeFrequency: "daily" as const, priority: 0.7 })),
    { url: `${SITE_URL}/how-it-works`, changeFrequency: "monthly", priority: 0.4 },
  ];
}
