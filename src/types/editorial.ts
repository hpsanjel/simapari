import type { SupportedLanguage } from "@/types";

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  accentColor?: string;
}

export interface AuthorSummary {
  id: string;
  name: string;
  slug: string;
  roleTitle?: string;
  avatarUrl?: string;
  bio?: string;
  articleCount?: number;
  email?: string;
  socialHandle?: string;
}

export interface MediaAsset {
  url: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

export interface EditorialArticle {
  id: string;
  title: string;
  slug: string;
  subtitle?: string;
  excerpt?: string;
  category: CategorySummary;
  author: AuthorSummary;
  featuredImage?: MediaAsset;
  publishedAt: string;
  readingTimeMinutes?: number;
  isBreaking?: boolean;
  isFeatured?: boolean;
  language?: SupportedLanguage;
  viewCount?: number;
}

export interface VideoArticle extends EditorialArticle {
  durationLabel: string;
  videoUrl?: string;
}

export interface BreakingNewsItem {
  id: string;
  title: string;
  href: string;
  categoryName?: string;
  publishedAt?: string;
}
