import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EditorialArticle } from "@/types/editorial";
import { CategoryBadge } from "@/components/shared/category-badge";

interface TrendingNewsListProps {
  articles: readonly EditorialArticle[];
  title?: string;
  maxItems?: number;
  className?: string;
}

export function TrendingNewsList({
  articles,
  title = "Trending Stories",
  maxItems = 5,
  className,
}: TrendingNewsListProps) {
  const visibleArticles = articles.slice(0, maxItems);

  if (visibleArticles.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={title}
      className={cn(
        "rounded-sm border border-rule-hairline bg-surface-paper p-4 sm:p-5",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-rule-strong pb-2.5">
        <h2 className="font-heading text-lg font-bold tracking-tight text-foreground">
          {title}
        </h2>
        <TrendingUp className="h-4 w-4 text-brand-crimson" aria-hidden="true" />
      </div>

      <ol className="divide-y divide-rule-hairline">
        {visibleArticles.map((article, index) => {
          const rank = String(index + 1).padStart(2, "0");

          return (
            <li key={article.id} className="py-3.5 first:pt-3 last:pb-0">
              <article className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="font-heading text-xl font-bold leading-none tabular-nums text-brand-crimson/80"
                >
                  {rank}
                </span>
                <div className="min-w-0 flex-1">
                  <CategoryBadge category={article.category} className="mb-1" />
                  <h3 className="editorial-headline-sm text-foreground">
                    <Link
                      href={`/news/${article.slug}`}
                      className="transition-colors hover:text-brand-crimson"
                    >
                      {article.title}
                    </Link>
                  </h3>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
