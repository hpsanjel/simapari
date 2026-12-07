import type { PublicArticleDetail } from "@/features/articles/types/public-article.types";
import type { BreadcrumbItem } from "@/components/navigation/breadcrumb-nav";
import { siteConfig } from "@/config/site";

export function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

export function buildCanonicalUrl(path: string): string {
  const base = getBaseUrl().replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildNewsArticleJsonLd(article: PublicArticleDetail) {
  const url = buildCanonicalUrl(`/news/${article.slug}`);

  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    headline: article.seo?.title || article.title,
    description: article.seo?.description || article.subtitle || article.excerpt || "",
    image: article.featuredImage?.url ? [article.featuredImage.url] : undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    inLanguage: article.language === "ne" ? "ne-NP" : "en-US",
    articleSection: article.category.name,
    author: {
      "@type": "Person",
      name: article.authorDetail.name,
      url: buildCanonicalUrl(`/author/${article.authorDetail.slug}`),
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: getBaseUrl(),
    },
  };
}

export function buildBreadcrumbJsonLd(items: readonly BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: item.href ? buildCanonicalUrl(item.href) : undefined,
    })),
  };
}
