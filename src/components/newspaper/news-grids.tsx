import Link from "next/link";
import { cn } from "@/lib/utils";
import type { EditorialArticle } from "@/types/editorial";
import { VerticalNewsCard } from "@/components/articles/vertical-news-card";
import { ArticleMeta } from "@/components/shared/article-meta";
import { CategoryBadge } from "@/components/shared/category-badge";
import { ResponsiveMedia } from "@/components/shared/responsive-media";

interface BaseNewsGridProps {
  articles: readonly EditorialArticle[];
  showExcerpt?: boolean;
  showCategory?: boolean;
  showAuthor?: boolean;
  adaptive?: boolean;
  className?: string;
}

const COLUMN_CLASSES = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
} as const;

function SingleGridSpotlight({
  article,
  showExcerpt,
  showCategory,
  showAuthor,
  className,
}: {
  article: EditorialArticle;
  showExcerpt: boolean;
  showCategory: boolean;
  showAuthor: boolean;
  className?: string;
}) {
  const articleHref = `/news/${article.slug}`;

  return (
    <div data-columns="1" className={cn("w-full", className)}>
      <article className="group grid grid-cols-1 gap-5 sm:grid-cols-12 sm:items-center sm:gap-6">
        <Link href={articleHref} className="block sm:col-span-5 lg:col-span-5">
          <ResponsiveMedia
            media={article.featuredImage}
            fallbackTitle={article.title}
            aspect="landscape"
            sizes="(max-width: 640px) 100vw, 42vw"
          />
        </Link>

        <div className="min-w-0 sm:col-span-7 lg:col-span-7">
          {showCategory ? (
            <CategoryBadge category={article.category} className="mb-2" />
          ) : null}
          <h3 className="editorial-headline-lg line-clamp-3 text-foreground">
            <Link
              href={articleHref}
              className="transition-colors hover:text-brand-crimson"
            >
              {article.title}
            </Link>
          </h3>
          {showExcerpt && (article.excerpt || article.subtitle) ? (
            <p className="editorial-deck mt-2.5 line-clamp-3">
              {article.excerpt ?? article.subtitle}
            </p>
          ) : null}
          <ArticleMeta
            author={article.author}
            publishedAt={article.publishedAt}
            language={article.language}
            showAuthor={showAuthor}
            className="mt-3"
          />
        </div>
      </article>
    </div>
  );
}

function NewsGrid({
  columns,
  articles,
  showExcerpt = true,
  showCategory = true,
  showAuthor = true,
  adaptive = true,
  className,
}: BaseNewsGridProps & { columns: 2 | 3 | 4 }) {
  if (articles.length === 0) {
    return null;
  }

  if (adaptive && articles.length === 1) {
    return (
      <SingleGridSpotlight
        article={articles[0]}
        showExcerpt={showExcerpt}
        showCategory={showCategory}
        showAuthor={showAuthor}
        className={className}
      />
    );
  }

  const effectiveColumns = adaptive
    ? (Math.min(columns, articles.length) as 1 | 2 | 3 | 4)
    : columns;

  return (
    <div
      data-columns={String(effectiveColumns)}
      className={cn(
        "grid gap-6",
        COLUMN_CLASSES[effectiveColumns],
        className
      )}
    >
      {articles.map((article) => (
        <VerticalNewsCard
          key={article.id}
          article={article}
          showExcerpt={showExcerpt}
          showCategory={showCategory}
          showAuthor={showAuthor}
        />
      ))}
    </div>
  );
}

export function TwoColumnNewsGrid(props: BaseNewsGridProps) {
  return <NewsGrid columns={2} {...props} />;
}

export function ThreeColumnNewsGrid(props: BaseNewsGridProps) {
  return <NewsGrid columns={3} {...props} />;
}

export function FourColumnNewsGrid(props: BaseNewsGridProps) {
  return <NewsGrid columns={4} {...props} />;
}
