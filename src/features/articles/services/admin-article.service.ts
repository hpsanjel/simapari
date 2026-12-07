import "server-only";

import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/mongodb/connection";
import {
  ArticleModel,
  AuditLogModel,
  AuthorModel,
  CategoryModel,
} from "@/lib/mongodb/models";
import { hasPermission } from "@/config/permissions";
import type { SessionPayload } from "@/server/auth/session";
import {
  AppError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/server/utils/errors";
import { createSlug } from "@/server/utils/slug";
import type {
  ArticleTransitionInput,
  CreateArticleInput,
  UpdateArticleInput,
} from "@/features/articles/validators/article.validator";
import type { ArticleStatus, PaginatedResult, SupportedLanguage } from "@/types";

export interface AdminArticleSummary {
  id: string;
  title: string;
  slug: string;
  status: ArticleStatus;
  featured: boolean;
  breakingNews: boolean;
  language: SupportedLanguage;
  views: number;
  publishedAt?: string | null;
  scheduledAt?: string | null;
  updatedAt: string;
  category: { id: string; name: string; slug: string };
  author: { id: string; name: string; slug: string };
}

export interface AdminArticleDetail extends AdminArticleSummary {
  subtitle?: string;
  excerpt?: string;
  content: Record<string, unknown>;
  featuredImage?: {
    url: string;
    alt: string;
    caption?: string;
    width?: number;
    height?: number;
  } | null;
  subcategory?: { id: string; name: string; slug: string } | null;
  tags: string[];
  isOpinion: boolean;
  isVideo: boolean;
  videoUrl?: string;
  videoDuration?: string;
  translationGroupId?: string;
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
}

export interface DashboardOverviewData {
  stats: {
    totalArticles: number;
    publishedArticles: number;
    draftArticles: number;
    pendingReviews: number;
    totalAuthors: number;
  };
  recentArticles: AdminArticleSummary[];
  mostViewedArticles: AdminArticleSummary[];
  recentActivity: {
    id: string;
    actorName: string;
    actorRole: string;
    action: string;
    summary: string;
    createdAt: string;
  }[];
}

interface PopulatedRef {
  _id: { toString(): string };
  name: string;
  slug: string;
}

interface AdminArticleLean {
  _id: { toString(): string };
  title: string;
  slug: string;
  subtitle?: string;
  excerpt?: string;
  content?: Record<string, unknown>;
  featuredImage?: {
    url: string;
    alt: string;
    caption?: string;
    width?: number;
    height?: number;
  } | null;
  category?: PopulatedRef | null;
  subcategory?: PopulatedRef | null;
  tags?: { toString(): string }[];
  author?: PopulatedRef | null;
  status: ArticleStatus;
  featured: boolean;
  breakingNews: boolean;
  isOpinion: boolean;
  isVideo: boolean;
  videoUrl?: string;
  videoDuration?: string;
  translationGroupId?: string;
  seo?: { title?: string; description?: string; keywords?: string[] };
  publishedAt?: Date | null;
  scheduledAt?: Date | null;
  updatedAt: Date;
  views: number;
  language: SupportedLanguage;
}

function mapAdminSummary(doc: AdminArticleLean): AdminArticleSummary {
  return {
    id: doc._id.toString(),
    title: doc.title,
    slug: doc.slug,
    status: doc.status,
    featured: Boolean(doc.featured),
    breakingNews: Boolean(doc.breakingNews),
    language: doc.language ?? "ne",
    views: doc.views ?? 0,
    publishedAt: doc.publishedAt ? doc.publishedAt.toISOString() : null,
    scheduledAt: doc.scheduledAt ? doc.scheduledAt.toISOString() : null,
    updatedAt: doc.updatedAt.toISOString(),
    category: doc.category
      ? {
          id: doc.category._id.toString(),
          name: doc.category.name,
          slug: doc.category.slug,
        }
      : { id: "", name: "Uncategorized", slug: "national" },
    author: doc.author
      ? {
          id: doc.author._id.toString(),
          name: doc.author.name,
          slug: doc.author.slug,
        }
      : { id: "", name: "Unknown", slug: "unknown" },
  };
}

async function ensureUniqueArticleSlug(
  desiredSlug: string,
  excludeId?: string
): Promise<string> {
  const base = createSlug(desiredSlug);
  const existing = await ArticleModel.findOne({
    slug: base,
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
  })
    .select("_id")
    .lean();

  if (!existing) {
    return base;
  }

  throw new ConflictError(`An article with slug "${base}" already exists`);
}

async function recordAudit(
  session: SessionPayload,
  action: string,
  targetId: string,
  summary: string
) {
  await AuditLogModel.create({
    actor: session.userId,
    actorName: session.name,
    actorRole: session.role,
    action,
    targetType: "article",
    targetId,
    summary,
  });
}

function revalidatePublicArticlePaths(slug: string, categorySlug?: string) {
  revalidatePath("/", "layout");
  revalidatePath(`/news/${slug}`);
  if (categorySlug) {
    revalidatePath(`/category/${categorySlug}`);
  }
}

export async function getDashboardOverview(): Promise<DashboardOverviewData> {
  await connectToDatabase();

  const [
    totalArticles,
    publishedArticles,
    draftArticles,
    pendingReviews,
    totalAuthors,
    recentRaw,
    mostViewedRaw,
    auditRaw,
  ] = await Promise.all([
    ArticleModel.countDocuments({}),
    ArticleModel.countDocuments({ status: "published" }),
    ArticleModel.countDocuments({ status: "draft" }),
    ArticleModel.countDocuments({ status: "review" }),
    AuthorModel.countDocuments({ isActive: true }),
    ArticleModel.find({})
      .select("-content -galleryImages")
      .populate("category", "name slug")
      .populate("author", "name slug")
      .sort({ updatedAt: -1 })
      .limit(6)
      .lean<AdminArticleLean[]>(),
    ArticleModel.find({ status: "published" })
      .select("-content -galleryImages")
      .populate("category", "name slug")
      .populate("author", "name slug")
      .sort({ views: -1 })
      .limit(5)
      .lean<AdminArticleLean[]>(),
    AuditLogModel.find({})
      .sort({ createdAt: -1 })
      .limit(8)
      .lean<
        {
          _id: { toString(): string };
          actorName: string;
          actorRole: string;
          action: string;
          summary: string;
          createdAt: Date;
        }[]
      >(),
  ]);

  return {
    stats: {
      totalArticles,
      publishedArticles,
      draftArticles,
      pendingReviews,
      totalAuthors,
    },
    recentArticles: recentRaw.map(mapAdminSummary),
    mostViewedArticles: mostViewedRaw.map(mapAdminSummary),
    recentActivity: auditRaw.map((item) => ({
      id: item._id.toString(),
      actorName: item.actorName,
      actorRole: item.actorRole,
      action: item.action,
      summary: item.summary,
      createdAt: item.createdAt.toISOString(),
    })),
  };
}

export async function listAdminArticles(params: {
  q?: string;
  status?: string;
  category?: string;
  page: number;
  limit: number;
}): Promise<PaginatedResult<AdminArticleSummary>> {
  await connectToDatabase();

  const filter: Record<string, unknown> = {};
  if (params.status && params.status !== "all") {
    filter.status = params.status;
  }
  if (params.category) {
    filter.category = params.category;
  }
  if (params.q && params.q.trim().length > 0) {
    const escaped = params.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [{ title: regex }, { slug: regex }];
  }

  const skip = (params.page - 1) * params.limit;

  const [docs, total] = await Promise.all([
    ArticleModel.find(filter)
      .select("-content -galleryImages")
      .populate("category", "name slug")
      .populate("author", "name slug")
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(params.limit)
      .lean<AdminArticleLean[]>(),
    ArticleModel.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / params.limit));

  return {
    items: docs.map(mapAdminSummary),
    pagination: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages,
      hasNextPage: params.page < totalPages,
      hasPrevPage: params.page > 1,
    },
  };
}

export async function getAdminArticleById(id: string): Promise<AdminArticleDetail> {
  await connectToDatabase();

  const doc = await ArticleModel.findById(id)
    .populate("category", "name slug")
    .populate("subcategory", "name slug")
    .populate("author", "name slug")
    .lean<AdminArticleLean | null>();

  if (!doc) {
    throw new NotFoundError("Article not found");
  }

  return {
    ...mapAdminSummary(doc),
    subtitle: doc.subtitle,
    excerpt: doc.excerpt,
    content: doc.content ?? { type: "doc", content: [] },
    featuredImage: doc.featuredImage ?? null,
    subcategory: doc.subcategory
      ? {
          id: doc.subcategory._id.toString(),
          name: doc.subcategory.name,
          slug: doc.subcategory.slug,
        }
      : null,
    tags: (doc.tags ?? []).map((t) => t.toString()),
    isOpinion: Boolean(doc.isOpinion),
    isVideo: Boolean(doc.isVideo),
    videoUrl: doc.videoUrl,
    videoDuration: doc.videoDuration,
    translationGroupId: doc.translationGroupId,
    seo: doc.seo,
  };
}

export async function createAdminArticle(
  input: CreateArticleInput,
  session: SessionPayload
): Promise<AdminArticleDetail> {
  if (!hasPermission(session.role, "articles:create")) {
    throw new ForbiddenError("You are not permitted to create articles");
  }

  await connectToDatabase();
  const slug = await ensureUniqueArticleSlug(input.slug || input.title);

  const created = await ArticleModel.create({
    title: input.title,
    slug,
    subtitle: input.subtitle,
    excerpt: input.excerpt,
    content: input.content,
    featuredImage: input.featuredImage ?? undefined,
    category: input.category,
    subcategory: input.subcategory || null,
    tags: input.tags,
    author: input.author,
    status: "draft", // Always start as draft; publishing requires workflow transition
    featured: hasPermission(session.role, "articles:publish")
      ? input.featured
      : false,
    breakingNews: hasPermission(session.role, "articles:publish")
      ? input.breakingNews
      : false,
    isOpinion: input.isOpinion,
    isVideo: input.isVideo,
    videoUrl: input.videoUrl,
    videoDuration: input.videoDuration,
    language: input.language,
    translationGroupId: input.translationGroupId || undefined,
    seo: input.seo,
  });

  await recordAudit(
    session,
    "article:created",
    created._id.toString(),
    `Created draft "${created.title}"`
  );

  return getAdminArticleById(created._id.toString());
}

export async function updateAdminArticle(
  id: string,
  input: UpdateArticleInput,
  session: SessionPayload
): Promise<AdminArticleDetail> {
  await connectToDatabase();

  const existing = await ArticleModel.findById(id).populate("category", "slug");
  if (!existing) {
    throw new NotFoundError("Article not found");
  }

  const canEditAny = hasPermission(session.role, "articles:edit_any");
  const isOwnArticle =
    Boolean(session.authorProfileId) &&
    existing.author.toString() === session.authorProfileId;

  if (!canEditAny && !(hasPermission(session.role, "articles:edit_own") && isOwnArticle)) {
    throw new ForbiddenError("You can only edit your own articles");
  }

  if (existing.status === "published" && !hasPermission(session.role, "articles:publish")) {
    throw new ForbiddenError("Only editors or admins can edit published articles");
  }

  if (input.slug && input.slug !== existing.slug) {
    existing.slug = await ensureUniqueArticleSlug(input.slug, id);
  }

  if (input.title !== undefined) existing.title = input.title;
  if (input.subtitle !== undefined) existing.subtitle = input.subtitle;
  if (input.excerpt !== undefined) existing.excerpt = input.excerpt;
  if (input.content !== undefined) existing.content = input.content;
  if (input.featuredImage !== undefined) {
    existing.featuredImage = input.featuredImage ?? undefined;
  }
  if (input.category !== undefined) {
    existing.set("category", input.category);
  }
  if (input.subcategory !== undefined) {
    existing.set("subcategory", input.subcategory || null);
  }
  if (input.tags !== undefined) {
    existing.set("tags", input.tags);
  }
  if (input.author !== undefined && canEditAny) {
    existing.set("author", input.author);
  }
  if (input.isOpinion !== undefined) existing.isOpinion = input.isOpinion;
  if (input.isVideo !== undefined) existing.isVideo = input.isVideo;
  if (input.videoUrl !== undefined) existing.videoUrl = input.videoUrl;
  if (input.videoDuration !== undefined) existing.videoDuration = input.videoDuration;
  if (input.language !== undefined) {
    existing.language = input.language as SupportedLanguage;
  }
  if (input.translationGroupId !== undefined) {
    existing.translationGroupId = input.translationGroupId || undefined;
  }
  if (input.seo !== undefined) existing.seo = input.seo;

  if (hasPermission(session.role, "articles:publish")) {
    if (input.featured !== undefined) existing.featured = input.featured;
    if (input.breakingNews !== undefined) existing.breakingNews = input.breakingNews;
  }

  await existing.save();

  await recordAudit(
    session,
    "article:updated",
    existing._id.toString(),
    `Updated article "${existing.title}"`
  );

  if (existing.status === "published") {
    const cat = await CategoryModel.findById(existing.category).select("slug").lean<{ slug?: string } | null>();
    revalidatePublicArticlePaths(existing.slug, cat?.slug);
  }

  return getAdminArticleById(id);
}

export async function transitionArticleStatus(
  id: string,
  input: ArticleTransitionInput,
  session: SessionPayload
): Promise<AdminArticleDetail> {
  await connectToDatabase();

  const existing = await ArticleModel.findById(id);
  if (!existing) {
    throw new NotFoundError("Article not found");
  }

  const canEditAny = hasPermission(session.role, "articles:edit_any");
  const isOwnArticle =
    Boolean(session.authorProfileId) &&
    existing.author.toString() === session.authorProfileId;

  switch (input.action) {
    case "submit_review": {
      if (!hasPermission(session.role, "articles:submit_review")) {
        throw new ForbiddenError("Not permitted to submit articles for review");
      }
      if (!canEditAny && !isOwnArticle && hasPermission(session.role, "articles:edit_own") === false) {
        throw new ForbiddenError("You can only submit your own articles");
      }
      if (existing.status !== "draft") {
        throw new AppError("Only draft articles can be submitted for review", 400);
      }
      existing.status = "review";
      break;
    }

    case "request_changes": {
      if (!hasPermission(session.role, "articles:approve")) {
        throw new ForbiddenError("Only editors or admins can return articles for revision");
      }
      existing.status = "draft";
      break;
    }

    case "approve": {
      if (!hasPermission(session.role, "articles:approve")) {
        throw new ForbiddenError("Only editors or admins can approve articles");
      }
      existing.status = "approved";
      break;
    }

    case "publish": {
      if (!hasPermission(session.role, "articles:publish")) {
        throw new ForbiddenError("Only editors or admins can publish articles");
      }
      existing.status = "published";
      existing.publishedAt = existing.publishedAt ?? new Date();
      existing.scheduledAt = null;
      break;
    }

    case "schedule": {
      if (!hasPermission(session.role, "articles:publish")) {
        throw new ForbiddenError("Only editors or admins can schedule articles");
      }
      if (!input.scheduledAt) {
        throw new AppError("Scheduled publication date is required", 400);
      }
      existing.status = "scheduled";
      existing.scheduledAt = new Date(input.scheduledAt);
      break;
    }

    case "unpublish": {
      if (!hasPermission(session.role, "articles:publish")) {
        throw new ForbiddenError("Only editors or admins can unpublish articles");
      }
      existing.status = "draft";
      break;
    }

    case "archive": {
      if (!hasPermission(session.role, "articles:archive")) {
        throw new ForbiddenError("Only editors or admins can archive articles");
      }
      existing.status = "archived";
      break;
    }
  }

  await existing.save();

  await recordAudit(
    session,
    `article:${input.action}`,
    existing._id.toString(),
    `${input.action.replace("_", " ")} on "${existing.title}"${input.note ? ` (${input.note})` : ""}`
  );

  const cat = await CategoryModel.findById(existing.category).select("slug").lean<{ slug?: string } | null>();
  revalidatePublicArticlePaths(existing.slug, cat?.slug);

  return getAdminArticleById(id);
}

export async function deleteAdminArticle(
  id: string,
  session: SessionPayload
): Promise<void> {
  if (!hasPermission(session.role, "articles:archive")) {
    throw new ForbiddenError("Only editors or admins can delete articles");
  }

  await connectToDatabase();
  const existing = await ArticleModel.findById(id);
  if (!existing) {
    throw new NotFoundError("Article not found");
  }

  const slug = existing.slug;
  const title = existing.title;
  const categoryId = existing.category;
  await existing.deleteOne();

  await recordAudit(
    session,
    "article:deleted",
    id,
    `Deleted article "${title}"`
  );

  const cat = await CategoryModel.findById(categoryId).select("slug").lean<{ slug?: string } | null>();
  revalidatePublicArticlePaths(slug, cat?.slug);
}
