import type { MetadataRoute } from "next";
import { connectToDatabase } from "@/lib/mongodb/connection";
import {
  ArticleModel,
  AuthorModel,
  CategoryModel,
  TagModel,
} from "@/lib/mongodb/models";
import { buildCanonicalUrl } from "@/lib/seo/metadata";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: buildCanonicalUrl("/"),
      changeFrequency: "hourly",
      priority: 1,
    },
    {
      url: buildCanonicalUrl("/search"),
      changeFrequency: "daily",
      priority: 0.5,
    },
  ];

  try {
    await connectToDatabase();

    const [articles, categories, authors, tags] = await Promise.all([
      ArticleModel.find({ status: "published" })
        .select("slug updatedAt publishedAt")
        .sort({ publishedAt: -1 })
        .limit(5000)
        .lean<{ slug: string; updatedAt: Date; publishedAt?: Date | null }[]>(),
      CategoryModel.find({ isActive: true })
        .select("slug updatedAt")
        .lean<{ slug: string; updatedAt: Date }[]>(),
      AuthorModel.find({ isActive: true })
        .select("slug updatedAt")
        .lean<{ slug: string; updatedAt: Date }[]>(),
      TagModel.find({})
        .select("slug updatedAt")
        .lean<{ slug: string; updatedAt: Date }[]>(),
    ]);

    return [
      ...staticEntries,
      ...categories.map((c) => ({
        url: buildCanonicalUrl(`/category/${c.slug}`),
        lastModified: c.updatedAt,
        changeFrequency: "hourly" as const,
        priority: 0.85,
      })),
      ...articles.map((a) => ({
        url: buildCanonicalUrl(`/news/${a.slug}`),
        lastModified: a.updatedAt ?? a.publishedAt ?? new Date(),
        changeFrequency: "daily" as const,
        priority: 0.8,
      })),
      ...authors.map((au) => ({
        url: buildCanonicalUrl(`/author/${au.slug}`),
        lastModified: au.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
      ...tags.map((t) => ({
        url: buildCanonicalUrl(`/tag/${t.slug}`),
        lastModified: t.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.5,
      })),
    ];
  } catch {
    return staticEntries;
  }
}
