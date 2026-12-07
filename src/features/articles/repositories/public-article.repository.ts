import "server-only";

import type { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb/connection";
import { ArticleModel } from "@/lib/mongodb/models";
import { normalizeLookupSlug } from "@/server/utils/slug";
import {
  mapToEditorialArticle,
  mapToPublicArticleDetail,
  mapToVideoArticle,
  type ArticleDetailLean,
  type ArticleListLean,
} from "./article.mapper";
import type { EditorialArticle, VideoArticle } from "@/types/editorial";
import type { PublicArticleDetail } from "../types/public-article.types";
import type { PaginatedResult, SupportedLanguage } from "@/types";

const LIST_PROJECTION = "-content -galleryImages";
let lastScheduledSweepAt = 0;

export async function promoteDueScheduledArticles(): Promise<number> {
  await connectToDatabase();

  const nowMs = Date.now();
  if (nowMs - lastScheduledSweepAt < 30_000) {
    return 0;
  }
  lastScheduledSweepAt = nowMs;

  const now = new Date();
  const result = await ArticleModel.updateMany(
    {
      status: "scheduled",
      scheduledAt: { $lte: now },
    },
    {
      $set: {
        status: "published",
        publishedAt: now,
        scheduledAt: null,
      },
    }
  );

  return result.modifiedCount ?? 0;
}

function buildPublishedFilter(): Record<string, unknown> {
  const now = new Date();
  return {
    status: "published",
    $or: [{ publishedAt: { $lte: now } }, { publishedAt: null }],
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function queryPublishedList(
  filter: Record<string, unknown>,
  sort: Record<string, 1 | -1>,
  limit: number,
  skip = 0
): Promise<ArticleListLean[]> {
  await connectToDatabase();

  const docs = await ArticleModel.find({
    ...buildPublishedFilter(),
    ...filter,
  })
    .select(LIST_PROJECTION)
    .populate("category", "name slug accentColor")
    .populate("author", "name slug roleTitle avatarUrl")
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .lean<ArticleListLean[]>();

  return docs;
}

export async function findBreakingArticles(
  limit = 6
): Promise<EditorialArticle[]> {
  const docs = await queryPublishedList(
    { breakingNews: true },
    { publishedAt: -1, createdAt: -1 },
    limit
  );
  return docs.map(mapToEditorialArticle);
}

export async function findFeaturedArticles(
  limit = 4
): Promise<EditorialArticle[]> {
  const docs = await queryPublishedList(
    { featured: true },
    { publishedAt: -1, createdAt: -1 },
    limit
  );
  return docs.map(mapToEditorialArticle);
}

export async function findLatestArticles(
  limit = 10,
  excludeIds: string[] = []
): Promise<EditorialArticle[]> {
  const filter =
    excludeIds.length > 0 ? { _id: { $nin: excludeIds } } : {};
  const docs = await queryPublishedList(
    filter,
    { publishedAt: -1, createdAt: -1 },
    limit
  );
  return docs.map(mapToEditorialArticle);
}

export async function findTrendingArticles(
  limit = 5
): Promise<EditorialArticle[]> {
  const docs = await queryPublishedList(
    {},
    { views: -1, publishedAt: -1 },
    limit
  );
  return docs.map(mapToEditorialArticle);
}

export async function findArticlesByCategoryId(
  categoryId: Types.ObjectId | string,
  limit = 6
): Promise<EditorialArticle[]> {
  const docs = await queryPublishedList(
    { $or: [{ category: categoryId }, { subcategory: categoryId }] },
    { publishedAt: -1, createdAt: -1 },
    limit
  );
  return docs.map(mapToEditorialArticle);
}

export async function findOpinionArticles(
  limit = 4
): Promise<EditorialArticle[]> {
  const docs = await queryPublishedList(
    { isOpinion: true },
    { publishedAt: -1, createdAt: -1 },
    limit
  );
  return docs.map(mapToEditorialArticle);
}

export async function findVideoArticles(limit = 4): Promise<VideoArticle[]> {
  const docs = await queryPublishedList(
    { isVideo: true },
    { publishedAt: -1, createdAt: -1 },
    limit
  );
  return docs.map(mapToVideoArticle);
}

export async function findPublishedArticleBySlug(
  slug: string
): Promise<PublicArticleDetail | null> {
  await connectToDatabase();
  const normalizedSlug = normalizeLookupSlug(slug);
  if (!normalizedSlug) {
    return null;
  }

  const doc = await ArticleModel.findOne({
    slug: normalizedSlug,
    ...buildPublishedFilter(),
  })
    .populate("category", "name slug accentColor")
    .populate("subcategory", "name slug accentColor")
    .populate("author", "name slug roleTitle bio avatarUrl email")
    .populate("tags", "name slug")
    .lean<ArticleDetailLean | null>();

  if (!doc) {
    return null;
  }

  const mapped = mapToPublicArticleDetail(doc);

  if (doc.translationGroupId) {
    const siblings = await ArticleModel.find({
      _id: { $ne: doc._id.toString() },
      translationGroupId: doc.translationGroupId,
      ...buildPublishedFilter(),
    })
      .select("slug title language")
      .lean<{ slug: string; title: string; language: SupportedLanguage }[]>();

    mapped.translations = siblings.map((s) => ({
      slug: s.slug,
      title: s.title,
      language: s.language,
    }));
  }

  return mapped;
}

export async function findRelatedPublishedArticles(
  articleId: string,
  categoryId: string,
  limit = 3
): Promise<EditorialArticle[]> {
  const docs = await queryPublishedList(
    {
      _id: { $ne: articleId },
      category: categoryId,
    },
    { publishedAt: -1, createdAt: -1 },
    limit
  );
  return docs.map(mapToEditorialArticle);
}

export async function findPaginatedPublishedArticles(options: {
  filter?: Record<string, unknown>;
  sort?: Record<string, 1 | -1>;
  page: number;
  limit: number;
}): Promise<PaginatedResult<EditorialArticle>> {
  await connectToDatabase();

  const query = {
    ...buildPublishedFilter(),
    ...(options.filter ?? {}),
  };

  const skip = (options.page - 1) * options.limit;

  const [docs, total] = await Promise.all([
    ArticleModel.find(query)
      .select(LIST_PROJECTION)
      .populate("category", "name slug accentColor")
      .populate("author", "name slug roleTitle avatarUrl")
      .sort(options.sort ?? { publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(options.limit)
      .lean<ArticleListLean[]>(),
    ArticleModel.countDocuments(query),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / options.limit));

  return {
    items: docs.map(mapToEditorialArticle),
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      totalPages,
      hasNextPage: options.page < totalPages,
      hasPrevPage: options.page > 1,
    },
  };
}

export async function searchPublishedArticles(options: {
  query: string;
  categoryId?: string;
  language?: SupportedLanguage;
  sort?: "latest" | "views";
  page: number;
  limit: number;
}): Promise<PaginatedResult<EditorialArticle>> {
  const trimmed = options.query.trim();
  const filter: Record<string, unknown> = {};

  if (trimmed.length > 0) {
    const safePattern = new RegExp(escapeRegex(trimmed), "i");
    filter.$or = [
      { title: safePattern },
      { subtitle: safePattern },
      { excerpt: safePattern },
    ];
  }

  if (options.categoryId) {
    filter.category = options.categoryId;
  }

  if (options.language) {
    filter.language = options.language;
  }

  const sort: Record<string, 1 | -1> =
    options.sort === "views"
      ? { views: -1, publishedAt: -1 }
      : { publishedAt: -1, createdAt: -1 };

  return findPaginatedPublishedArticles({
    filter,
    sort,
    page: options.page,
    limit: options.limit,
  });
}

export async function incrementPublishedArticleViewBySlug(
  slug: string
): Promise<boolean> {
  await connectToDatabase();
  const normalizedSlug = normalizeLookupSlug(slug);
  if (!normalizedSlug) {
    return false;
  }
  const result = await ArticleModel.updateOne(
    { slug: normalizedSlug, ...buildPublishedFilter() },
    { $inc: { views: 1 } }
  );
  return result.modifiedCount > 0;
}
