import type {
  AuthorSummary,
  CategorySummary,
  EditorialArticle,
  MediaAsset,
  VideoArticle,
} from "@/types/editorial";
import type { SupportedLanguage } from "@/types";
import type {
  PublicArticleDetail,
  TagSummary,
  TipTapNode,
} from "@/features/articles/types/public-article.types";

export interface PopulatedCategoryLean {
  _id: { toString(): string };
  name: string;
  slug: string;
  accentColor?: string;
}

export interface PopulatedAuthorLean {
  _id: { toString(): string };
  name: string;
  slug: string;
  roleTitle?: string;
  bio?: string;
  avatarUrl?: string;
  email?: string;
}

export interface PopulatedTagLean {
  _id: { toString(): string };
  name: string;
  slug: string;
}

export interface ArticleListLean {
  _id: { toString(): string };
  title: string;
  slug: string;
  subtitle?: string;
  excerpt?: string;
  featuredImage?: MediaAsset;
  category?: PopulatedCategoryLean | null;
  author?: PopulatedAuthorLean | null;
  publishedAt?: Date | null;
  createdAt: Date;
  readingTimeMinutes?: number;
  featured?: boolean;
  breakingNews?: boolean;
  isVideo?: boolean;
  videoUrl?: string;
  videoDuration?: string;
  language?: SupportedLanguage;
  views?: number;
}

export interface ArticleDetailLean extends ArticleListLean {
  content?: TipTapNode;
  updatedAt: Date;
  subcategory?: PopulatedCategoryLean | null;
  tags?: PopulatedTagLean[];
  galleryImages?: MediaAsset[];
  isOpinion?: boolean;
  translationGroupId?: string;
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
}

function mapCategory(cat?: PopulatedCategoryLean | null): CategorySummary {
  if (!cat) {
    return { id: "uncategorized", name: "News", slug: "national" };
  }
  return {
    id: cat._id.toString(),
    name: cat.name,
    slug: cat.slug,
    accentColor: cat.accentColor,
  };
}

function mapAuthor(author?: PopulatedAuthorLean | null): AuthorSummary {
  if (!author) {
    return { id: "newsroom", name: "Simapari Desk", slug: "simapari-desk" };
  }
  return {
    id: author._id.toString(),
    name: author.name,
    slug: author.slug,
    roleTitle: author.roleTitle,
    bio: author.bio,
    avatarUrl: author.avatarUrl,
    email: author.email,
  };
}

export function mapToEditorialArticle(doc: ArticleListLean): EditorialArticle {
  const publishedDate = doc.publishedAt ?? doc.createdAt;
  return {
    id: doc._id.toString(),
    title: doc.title,
    slug: doc.slug,
    subtitle: doc.subtitle,
    excerpt: doc.excerpt,
    category: mapCategory(doc.category),
    author: mapAuthor(doc.author),
    featuredImage: doc.featuredImage,
    publishedAt: publishedDate.toISOString(),
    readingTimeMinutes: doc.readingTimeMinutes ?? 3,
    isBreaking: Boolean(doc.breakingNews),
    isFeatured: Boolean(doc.featured),
    language: doc.language ?? "ne",
    viewCount: doc.views ?? 0,
  };
}

export function mapToVideoArticle(doc: ArticleListLean): VideoArticle {
  return {
    ...mapToEditorialArticle(doc),
    durationLabel: doc.videoDuration || "03:00",
    videoUrl: doc.videoUrl,
  };
}

export function mapToPublicArticleDetail(
  doc: ArticleDetailLean
): PublicArticleDetail {
  const base = mapToEditorialArticle(doc);
  const authorDetail = mapAuthor(doc.author);
  const tags: TagSummary[] = (doc.tags ?? []).map((t) => ({
    id: t._id.toString(),
    name: t.name,
    slug: t.slug,
  }));

  return {
    ...base,
    content: doc.content ?? { type: "doc", content: [] },
    updatedAt: doc.updatedAt.toISOString(),
    subcategory: doc.subcategory ? mapCategory(doc.subcategory) : undefined,
    tags,
    galleryImages: doc.galleryImages ?? [],
    isOpinion: Boolean(doc.isOpinion),
    isVideo: Boolean(doc.isVideo),
    videoUrl: doc.videoUrl,
    videoDuration: doc.videoDuration,
    seo: doc.seo,
    views: doc.views ?? 0,
    language: doc.language ?? "ne",
    translationGroupId: doc.translationGroupId,
    authorDetail,
  };
}
