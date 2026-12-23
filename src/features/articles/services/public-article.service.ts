import "server-only";

import {
  findArticlesByCategoryId,
  findBreakingArticles,
  findFeaturedArticles,
  findLatestArticles,
  findOpinionArticles,
  findPaginatedPublishedArticles,
  findPublishedArticleBySlug,
  findRelatedPublishedArticles,
  findTrendingArticles,
  findVideoArticles,
  incrementPublishedArticleViewBySlug,
  promoteDueScheduledArticles,
} from "@/features/articles/repositories/public-article.repository";
import {
  findActiveCategories,
  findCategoryBySlug,
  findTagBySlug,
  type PublicCategoryRecord,
  type PublicTagRecord,
} from "@/features/categories/repositories/category.repository";
import { findAuthorBySlug } from "@/features/authors/repositories/author.repository";
import { findActiveAdsBySlot } from "@/features/advertisements/repositories/advertisement.repository";
import { getSiteSettings } from "@/features/advertisements/services/admin-modules.service";
import { getEditorialDictionary } from "@/lib/i18n/dictionary";
import { isValidImageSrc } from "@/lib/images";
import type {
  HomepageSectionsData,
  PublicArticleDetail,
} from "@/features/articles/types/public-article.types";
import type { AuthorSummary, EditorialArticle } from "@/types/editorial";
import type { PaginatedResult, SupportedLanguage } from "@/types";
import type { AdSlotData } from "@/components/layout/ad-slot";
import type { AdPlacementSlot } from "@/lib/mongodb/models";
import { primaryNavigation, type NavItem } from "@/config/navigation";

export async function getPublicNavigationItems(
  language: SupportedLanguage = "ne"
): Promise<NavItem[]> {
  const dict = getEditorialDictionary(language);

  try {
    const categories = await findActiveCategories();
    const navCategories = categories.filter((c) => c.showInNav);

    if (navCategories.length === 0) {
      return [...primaryNavigation];
    }

    return [
      { label: dict.home, href: "/", slug: "home" },
      ...navCategories.map((cat) => ({
        label: language === "ne" && cat.nameNe ? cat.nameNe : cat.name,
        href: `/category/${cat.slug}`,
        slug: cat.slug,
      })),
    ];
  } catch {
    return [...primaryNavigation];
  }
}

export async function getHomepagePayload(): Promise<{
  sections: HomepageSectionsData;
  ads: Partial<Record<AdPlacementSlot, AdSlotData>>;
  breakingTickerEnabled: boolean;
  contactEmail: string;
}> {
  await promoteDueScheduledArticles();

  const [
    categories,
    breakingRaw,
    featuredRaw,
    trendingNews,
    opinionNews,
    videoNews,
    ads,
    settings,
  ] = await Promise.all([
    findActiveCategories(),
    findBreakingArticles(6),
    findFeaturedArticles(4),
    findTrendingArticles(5),
    findOpinionArticles(4),
    findVideoArticles(4),
    findActiveAdsBySlot(),
    getSiteSettings(),
  ]);

  const categoryBySlug = new Map<string, PublicCategoryRecord>(
    categories.map((c) => [c.slug, c])
  );

  const breakingSpotlights = breakingRaw.filter(
    (item) => !isValidImageSrc(item.featuredImage?.url)
  );
  const spotlightIds = new Set<string>(breakingSpotlights.map((item) => item.id));
  const breakingTickerItems = breakingRaw.filter(
    (item) => !spotlightIds.has(item.id)
  );

  const eligibleFeatured = featuredRaw.filter((item) => !spotlightIds.has(item.id));
  let heroFeatured = eligibleFeatured[0] ?? null;
  let heroSecondary = eligibleFeatured.slice(1, 4);

  const excludeFromLatest = new Set<string>([
    ...spotlightIds,
    ...[heroFeatured, ...heroSecondary]
      .filter((a): a is EditorialArticle => Boolean(a))
      .map((a) => a.id),
  ]);

  const latestRaw = await findLatestArticles(12, Array.from(excludeFromLatest));

  if (!heroFeatured && latestRaw.length > 0) {
    heroFeatured = latestRaw[0];
    heroSecondary = latestRaw.slice(1, 4);
  } else if (heroSecondary.length < 3 && latestRaw.length > 0) {
    const needed = 3 - heroSecondary.length;
    heroSecondary = [...heroSecondary, ...latestRaw.slice(0, needed)];
  }

  const usedHeroIds = new Set<string>([
    ...spotlightIds,
    ...[heroFeatured, ...heroSecondary]
      .filter((a): a is EditorialArticle => Boolean(a))
      .map((a) => a.id),
  ]);

  const latestNews = latestRaw.filter((a) => !usedHeroIds.has(a.id)).slice(0, 8);

  const fetchCategoryArticles = async (
    slug: string,
    limit = 6
  ): Promise<EditorialArticle[]> => {
    const category = categoryBySlug.get(slug);
    if (!category) return [];
    return findArticlesByCategoryId(category.id, limit);
  };

  const [
    nationalNews,
    internationalNews,
    politicsNews,
    businessNews,
    technologyNews,
    sportsNews,
    entertainmentNews,
  ] = await Promise.all([
    fetchCategoryArticles("national", 6),
    fetchCategoryArticles("international", 6),
    fetchCategoryArticles("politics", 6),
    fetchCategoryArticles("business", 6),
    fetchCategoryArticles("technology", 3),
    fetchCategoryArticles("sports", 4),
    fetchCategoryArticles("entertainment", 6),
  ]);

  return {
    sections: {
      breakingNews: breakingTickerItems.map((item) => ({
        id: item.id,
        title: item.title,
        href: `/news/${item.slug}`,
        categoryName: item.category.name,
      })),
      breakingSpotlights,
      heroFeatured,
      heroSecondary,
      latestNews,
      trendingNews,
      nationalNews,
      internationalNews,
      politicsNews,
      businessNews,
      technologyNews,
      sportsNews,
      entertainmentNews,
      opinionNews,
      videoNews,
    },
    ads,
    breakingTickerEnabled: settings.breakingTickerEnabled,
    contactEmail: settings.contactEmail,
  };
}

export async function getArticlePageData(slug: string): Promise<{
  article: PublicArticleDetail;
  relatedArticles: EditorialArticle[];
  trendingArticles: EditorialArticle[];
  ads: Partial<Record<AdPlacementSlot, AdSlotData>>;
  contactEmail: string;
} | null> {
  const article = await findPublishedArticleBySlug(slug);
  if (!article) {
    return null;
  }

  const [relatedArticles, trendingArticles, ads, settings] = await Promise.all([
    findRelatedPublishedArticles(article.id, article.category.id, 3),
    findTrendingArticles(5),
    findActiveAdsBySlot(),
    getSiteSettings(),
  ]);

  return {
    article,
    relatedArticles,
    trendingArticles,
    ads,
    contactEmail: settings.contactEmail,
  };
}

export async function getCategoryPageData(
  slug: string,
  page = 1,
  limit = 12
): Promise<{
  category: PublicCategoryRecord;
  articles: PaginatedResult<EditorialArticle>;
  trendingArticles: EditorialArticle[];
  ads: Partial<Record<AdPlacementSlot, AdSlotData>>;
  contactEmail: string;
} | null> {
  const category = await findCategoryBySlug(slug);
  if (!category) {
    return null;
  }

  const safePage = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;

  const [articles, trendingArticles, ads, settings] = await Promise.all([
    findPaginatedPublishedArticles({
      filter: { $or: [{ category: category.id }, { subcategory: category.id }] },
      page: safePage,
      limit,
    }),
    findTrendingArticles(5),
    findActiveAdsBySlot(),
    getSiteSettings(),
  ]);

  return {
    category,
    articles,
    trendingArticles,
    ads,
    contactEmail: settings.contactEmail,
  };
}

export async function getAuthorPageData(
  slug: string,
  page = 1,
  limit = 12
): Promise<{
  author: AuthorSummary;
  articles: PaginatedResult<EditorialArticle>;
} | null> {
  const author = await findAuthorBySlug(slug);
  if (!author) {
    return null;
  }

  const safePage = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;

  const articles = await findPaginatedPublishedArticles({
    filter: { author: author.id },
    page: safePage,
    limit,
  });

  return {
    author,
    articles,
  };
}

export async function getTagPageData(
  slug: string,
  page = 1,
  limit = 12
): Promise<{
  tag: PublicTagRecord;
  articles: PaginatedResult<EditorialArticle>;
} | null> {
  const tag = await findTagBySlug(slug);
  if (!tag) {
    return null;
  }

  const safePage = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;

  const articles = await findPaginatedPublishedArticles({
    filter: { tags: tag.id },
    page: safePage,
    limit,
  });

  return {
    tag,
    articles,
  };
}

export async function recordArticleView(slug: string): Promise<boolean> {
  return incrementPublishedArticleViewBySlug(slug);
}
