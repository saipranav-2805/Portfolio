import type { MetadataRoute } from "next";
import { posts } from "@/data/posts";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/room`, changeFrequency: "yearly", priority: 0.5 },
    ...posts.map((p) => ({ url: `${SITE_URL}/posts/${p.slug}`, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
