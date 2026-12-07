import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye } from "lucide-react";
import { getArticlePageData } from "@/features/articles/services/public-article.service";
import { listApprovedCommentsForArticle } from "@/features/comments/services/public-comment.service";
import {
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildNewsArticleJsonLd,
  serializeJsonLd,
} from "@/lib/seo/metadata";
import { formatEditorialDate } from "@/lib/date";
import { isUnconfiguredExternalImage, isValidImageSrc } from "@/lib/images";
import { siteConfig } from "@/config/site";
import { AdSlot, EditorialContainer, EditorialSection } from "@/components/layout";
import { BreadcrumbNav } from "@/components/navigation";
import {
  ArticleComments,
  AuthorCard,
  ArticleViewTracker,
  RichTextRenderer,
  ShareButtons,
} from "@/components/articles";
import {
  EditorialGrid,
  RelatedNewsSection,
  TrendingNewsList,
} from "@/components/newspaper";
import { CategoryBadge, ResponsiveMedia } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";

function getSafeVideoEmbedUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (
      parsed.hostname === "www.youtube.com" ||
      parsed.hostname === "youtube.com"
    ) {
      const videoId = parsed.searchParams.get("v");
      return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
    }
    if (parsed.hostname === "youtu.be") {
      const videoId = parsed.pathname.slice(1);
      return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
    }
    if (parsed.hostname === "vimeo.com") {
      const videoId = parsed.pathname.slice(1);
      return videoId ? `https://player.vimeo.com/video/${videoId}` : null;
    }
    return null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: PageProps<"/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getArticlePageData(slug);

  if (!data) {
    return { title: "Article Not Found" };
  }

  const { article } = data;
  const title = article.seo?.title || article.title;
  const description =
    article.seo?.description || article.subtitle || article.excerpt || siteConfig.description;
  const canonical = buildCanonicalUrl(`/news/${article.slug}`);

  return {
    title,
    description,
    keywords: article.seo?.keywords,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: "article",
      url: canonical,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      section: article.category.name,
      authors: [article.authorDetail.name],
      images: article.featuredImage?.url
        ? [
            {
              url: article.featuredImage.url,
              alt: article.featuredImage.alt || article.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: article.featuredImage?.url ? [article.featuredImage.url] : undefined,
    },
  };
}

async function ArticleDetailContent({
  params,
}: Pick<PageProps<"/news/[slug]">, "params">) {
  const { slug } = await params;
  const data = await getArticlePageData(slug);
  if (!data) {
    notFound();
  }

  const { article, relatedArticles, trendingArticles, ads, contactEmail } = data;
  const approvedComments = await listApprovedCommentsForArticle(article.id);
  const canonicalUrl = buildCanonicalUrl(`/news/${article.slug}`);
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: article.category.name, href: `/category/${article.category.slug}` },
    { label: article.title },
  ];
  const embedUrl = getSafeVideoEmbedUrl(article.videoUrl);

  return (
    <main>
      <ArticleViewTracker slug={article.slug} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildNewsArticleJsonLd(article)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildBreadcrumbJsonLd(breadcrumbs)),
        }}
      />

      <EditorialSection spacing="compact">
        <EditorialContainer>
          <BreadcrumbNav items={breadcrumbs} className="mb-5" />

          <EditorialGrid
            main={
              <article className="min-w-0">
                <header className="border-b border-rule-hairline pb-5">
                  <div className="flex flex-wrap items-center gap-2">
                    {article.isBreaking ? (
                      <span className="rounded-sm bg-breaking-bg px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-[0.08em] text-breaking-fg">
                        Breaking
                      </span>
                    ) : null}
                    <CategoryBadge category={article.category} variant="pill" />
                    {article.subcategory ? (
                      <CategoryBadge category={article.subcategory} variant="subtle" />
                    ) : null}
                    {article.translations && article.translations.length > 0 ? (
                      <div className="ml-auto flex flex-wrap items-center gap-2">
                        {article.translations.map((tr) => (
                          <Link
                            key={tr.slug}
                            href={`/news/${tr.slug}`}
                            className="rounded-sm border border-brand-navy/30 bg-surface-paper px-2.5 py-0.5 text-xs font-semibold text-brand-navy transition-colors hover:bg-brand-navy hover:text-white"
                          >
                            {tr.language === "ne"
                              ? "नेपाली संस्करण पढ्नुहोस्"
                              : "Read English Edition"}
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <h1 className="editorial-display mt-3 text-foreground">
                    {article.title}
                  </h1>

                  {article.subtitle ? (
                    <p className="mt-3 text-lg leading-relaxed text-ink-secondary">
                      {article.subtitle}
                    </p>
                  ) : null}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="editorial-meta flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Link
                        href={`/author/${article.authorDetail.slug}`}
                        className="text-sm font-semibold text-foreground hover:text-brand-crimson"
                      >
                        {article.authorDetail.name}
                      </Link>
                      <span>•</span>
                      <time dateTime={article.publishedAt}>
                        Published {formatEditorialDate(article.publishedAt, article.language)}
                      </time>
                      {article.updatedAt !== article.publishedAt ? (
                        <>
                          <span>•</span>
                          <time dateTime={article.updatedAt}>
                            Updated {formatEditorialDate(article.updatedAt, article.language)}
                          </time>
                        </>
                      ) : null}
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {article.views.toLocaleString()} views
                      </span>
                    </div>

                    <ShareButtons title={article.title} url={canonicalUrl} />
                  </div>
                </header>

                {article.featuredImage?.url ? (
                  <figure className="my-6">
                    <ResponsiveMedia
                      media={article.featuredImage}
                      fallbackTitle={article.title}
                      aspect="hero"
                      priority
                      sizes="(max-width: 1024px) 100vw, 65vw"
                    />
                    {article.featuredImage.caption ? (
                      <figcaption className="mt-2 text-xs text-ink-muted">
                        {article.featuredImage.caption}
                      </figcaption>
                    ) : null}
                  </figure>
                ) : null}

                {embedUrl ? (
                  <div className="my-6 aspect-video w-full overflow-hidden rounded-sm border border-rule-hairline bg-black">
                    <iframe
                      src={embedUrl}
                      title={article.title}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : null}

                <RichTextRenderer document={article.content} className="mt-6" />

                {article.galleryImages.length > 0 ? (
                  <section aria-label="Image gallery" className="my-8 space-y-3">
                    <h2 className="font-heading text-lg font-bold text-foreground">
                      Photo Gallery
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {article.galleryImages
                        .filter((img) => isValidImageSrc(img.url))
                        .map((img, idx) => (
                          <figure key={`${img.url}-${idx}`}>
                            <div className="relative aspect-[3/2] overflow-hidden rounded-sm bg-surface-elevated">
                              <Image
                                src={img.url}
                                alt={img.alt || article.title}
                                fill
                                unoptimized={isUnconfiguredExternalImage(img.url)}
                                sizes="(max-width: 640px) 100vw, 400px"
                                className="object-cover"
                              />
                            </div>
                            {img.caption ? (
                              <figcaption className="mt-1.5 text-xs text-ink-muted">
                                {img.caption}
                              </figcaption>
                            ) : null}
                          </figure>
                        ))}
                    </div>
                  </section>
                ) : null}

                {article.tags.length > 0 ? (
                  <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-rule-hairline pt-5">
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                      Topics:
                    </span>
                    {article.tags.map((tag) => (
                      <Link
                        key={tag.id}
                        href={`/tag/${tag.slug}`}
                        className="rounded-sm border border-rule-hairline bg-surface-paper px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-brand-crimson hover:text-brand-crimson"
                      >
                        #{tag.name}
                      </Link>
                    ))}
                  </div>
                ) : null}

                <div className="mt-8">
                  <AdSlot
                    variant="inline"
                    ad={ads.inline}
                    contactEmail={contactEmail}
                  />
                </div>

                <div className="mt-8">
                  <AuthorCard author={article.authorDetail} />
                </div>

                <ArticleComments
                  articleId={article.id}
                  initialComments={approvedComments}
                />
              </article>
            }
            sidebar={
              <div className="space-y-6">
                <TrendingNewsList articles={trendingArticles} />
                <AdSlot
                  variant="sidebar"
                  ad={ads.sidebar}
                  contactEmail={contactEmail}
                />
              </div>
            }
          />

          {relatedArticles.length > 0 ? (
            <RelatedNewsSection
              articles={relatedArticles}
              viewAllHref={`/category/${article.category.slug}`}
              className="mt-12"
            />
          ) : null}
        </EditorialContainer>
      </EditorialSection>
    </main>
  );
}

export default function ArticleDetailPage({
  params,
}: PageProps<"/news/[slug]">) {
  return (
    <Suspense
      fallback={
        <EditorialContainer className="space-y-6 py-10">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="aspect-video w-full max-w-3xl" />
        </EditorialContainer>
      }
    >
      <ArticleDetailContent params={params} />
    </Suspense>
  );
}
