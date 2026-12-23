import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EditorialArticle } from "@/types/editorial";
import { SectionHeader } from "@/components/layout/editorial-section";
import { VerticalNewsCard } from "@/components/articles/vertical-news-card";
import { HorizontalNewsCard } from "@/components/articles/horizontal-news-card";
import { CompactNewsList } from "@/components/articles/compact-news-list";
import { ArticleMeta } from "@/components/shared/article-meta";
import { CategoryBadge } from "@/components/shared/category-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ResponsiveMedia } from "@/components/shared/responsive-media";

interface FeaturedCategorySectionProps {
  title: string;
  subtitle?: string;
  categorySlug: string;
  articles: readonly EditorialArticle[];
  layout?: "lead-split" | "grid-plus-list";
  accent?: "crimson" | "navy" | "ink";
  actionLabel?: string;
  readMoreLabel?: string;
  hideWhenEmpty?: boolean;
  className?: string;
}

const ACCENT_LINK_COLOR: Record<
  NonNullable<FeaturedCategorySectionProps["accent"]>,
  string
> = {
  crimson: "text-brand-crimson hover:text-brand-crimson-dark",
  navy: "text-brand-navy hover:text-foreground",
  ink: "text-foreground hover:text-brand-crimson",
};

const ACCENT_HEADLINE_HOVER: Record<
  NonNullable<FeaturedCategorySectionProps["accent"]>,
  string
> = {
  crimson: "hover:text-brand-crimson",
  navy: "hover:text-brand-navy",
  ink: "hover:text-brand-crimson",
};

function CategorySpotlightCard({
  article,
  accent,
  readMoreLabel,
}: {
  article: EditorialArticle;
  accent: NonNullable<FeaturedCategorySectionProps["accent"]>;
  readMoreLabel: string;
}) {
  const articleHref = `/news/${article.slug}`;

  return (
    <article
      data-layout="spotlight"
      className="group grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-8"
    >
      <Link href={articleHref} className="block lg:col-span-7">
        <ResponsiveMedia
          media={article.featuredImage}
          fallbackTitle={article.title}
          aspect="landscape"
          sizes="(max-width: 1024px) 100vw, 58vw"
        />
      </Link>

      <div className="flex flex-col justify-center lg:col-span-5">
        <div className="mb-2.5 flex items-center gap-2">
          <CategoryBadge category={article.category} />
        </div>

        <h3 className="editorial-headline-lg line-clamp-3 text-foreground lg:text-[1.875rem] lg:leading-[1.2]">
          <Link
            href={articleHref}
            className={cn("transition-colors", ACCENT_HEADLINE_HOVER[accent])}
          >
            {article.title}
          </Link>
        </h3>

        {article.excerpt || article.subtitle ? (
          <p className="editorial-deck mt-3 line-clamp-4">
            {article.excerpt ?? article.subtitle}
          </p>
        ) : null}

        <ArticleMeta
          author={article.author}
          publishedAt={article.publishedAt}
          readingTimeMinutes={article.readingTimeMinutes}
          language={article.language}
          showReadingTime
          className="mt-4"
        />

        <div className="mt-5">
          <Link
            href={articleHref}
            className={cn(
              "group/cta inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] transition-colors",
              ACCENT_LINK_COLOR[accent]
            )}
          >
            <span>{readMoreLabel}</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover/cta:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function FeaturedCategorySection({
  title,
  subtitle,
  categorySlug,
  articles,
  layout = "lead-split",
  accent = "crimson",
  actionLabel,
  readMoreLabel = "Read story",
  hideWhenEmpty = true,
  className,
}: FeaturedCategorySectionProps) {
  const count = articles.length;

  if (count === 0 && hideWhenEmpty) {
    return null;
  }

  const [leadArticle, ...restArticles] = articles;
  const secondaryCards = layout === "lead-split" ? restArticles.slice(0, 5) : [];

  return (
    <div className={cn("space-y-5", className)}>
      <SectionHeader
        title={title}
        subtitle={subtitle}
        href={`/category/${categorySlug}`}
        actionLabel={actionLabel}
        accent={accent}
      />

      {!leadArticle ? (
        <EmptyState
          title={`No ${title} stories published yet`}
          description="Published articles in this section will appear here automatically."
        />
      ) : count === 1 ? (
        <CategorySpotlightCard
          article={leadArticle}
          accent={accent}
          readMoreLabel={readMoreLabel}
        />
      ) : count === 2 ? (
        <div
          data-layout="two-column"
          className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-0"
        >
          {articles.map((article, index) => (
            <div
              key={article.id}
              className={cn(
                index === 0
                  ? "md:pr-6"
                  : "border-t border-rule-hairline pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-6"
              )}
            >
              <VerticalNewsCard
                article={article}
                aspect="landscape"
                showCategory={false}
              />
            </div>
          ))}
        </div>
      ) : count === 3 ? (
        <div
          data-layout="three-column"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {articles.map((article) => (
            <VerticalNewsCard
              key={article.id}
              article={article}
              aspect="landscape"
              showCategory={false}
            />
          ))}
        </div>
      ) : layout === "grid-plus-list" ? (
        <div
          data-layout="grid-plus-list"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <VerticalNewsCard
              article={leadArticle}
              aspect="landscape"
              showCategory={false}
            />
          </div>
          <div className="border-t border-rule-hairline pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <CompactNewsList
              articles={restArticles.slice(0, 5)}
              showBullets
              showMeta
            />
          </div>
        </div>
      ) : (
        <div
          data-layout="lead-split"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          <div className="lg:col-span-6">
            <VerticalNewsCard
              article={leadArticle}
              aspect="landscape"
              showCategory={false}
            />
          </div>
          <div className="border-t border-rule-hairline pt-4 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            {secondaryCards.map((article) => (
              <HorizontalNewsCard
                key={article.id}
                article={article}
                compact
                showCategory={false}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
