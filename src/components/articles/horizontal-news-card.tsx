import Link from "next/link";
import { cn } from "@/lib/utils";
import type { EditorialArticle } from "@/types/editorial";
import { CategoryBadge } from "@/components/shared/category-badge";
import { ArticleMeta } from "@/components/shared/article-meta";
import { ResponsiveMedia } from "@/components/shared/responsive-media";

interface HorizontalNewsCardProps {
  article: EditorialArticle;
  mediaPosition?: "left" | "right";
  showExcerpt?: boolean;
  showCategory?: boolean;
  compact?: boolean;
  className?: string;
}

export function HorizontalNewsCard({
  article,
  mediaPosition = "left",
  showExcerpt = false,
  showCategory = true,
  compact = false,
  className,
}: HorizontalNewsCardProps) {
  const articleHref = `/news/${article.slug}`;

  return (
    <article
      className={cn(
        "group grid grid-cols-[112px_1fr] items-start gap-3.5 border-b border-rule-hairline py-3.5 first:pt-0 last:border-b-0 sm:grid-cols-[144px_1fr] sm:gap-4",
        mediaPosition === "right" &&
          "grid-cols-[1fr_112px] sm:grid-cols-[1fr_144px]",
        compact && "grid-cols-[88px_1fr] sm:grid-cols-[104px_1fr] py-3",
        className
      )}
    >
      {mediaPosition === "left" ? (
        <Link href={articleHref} className="block">
          <ResponsiveMedia
            media={article.featuredImage}
            fallbackTitle={article.title}
            aspect="card"
            sizes="160px"
          />
        </Link>
      ) : null}

      <div className="min-w-0">
        {showCategory ? (
          <CategoryBadge category={article.category} className="mb-1" />
        ) : null}
        <h3
          className={cn(
            compact ? "editorial-headline-sm" : "editorial-headline-md",
            "line-clamp-3 text-foreground"
          )}
        >
          <Link
            href={articleHref}
            className="transition-colors hover:text-brand-crimson"
          >
            {article.title}
          </Link>
        </h3>
        {showExcerpt && (article.excerpt || article.subtitle) ? (
          <p className="editorial-deck mt-1.5 line-clamp-2 text-sm">
            {article.excerpt ?? article.subtitle}
          </p>
        ) : null}
        <ArticleMeta
          author={article.author}
          publishedAt={article.publishedAt}
          language={article.language}
          showAuthor={!compact}
          className="mt-2"
        />
      </div>

      {mediaPosition === "right" ? (
        <Link href={articleHref} className="block">
          <ResponsiveMedia
            media={article.featuredImage}
            fallbackTitle={article.title}
            aspect="card"
            sizes="160px"
          />
        </Link>
      ) : null}
    </article>
  );
}
