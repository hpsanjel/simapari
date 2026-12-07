import Link from "next/link";
import { cn } from "@/lib/utils";
import type { EditorialArticle } from "@/types/editorial";
import { ArticleMeta } from "@/components/shared/article-meta";
import { CategoryBadge } from "@/components/shared/category-badge";

interface CompactNewsListProps {
  articles: readonly EditorialArticle[];
  showCategory?: boolean;
  showMeta?: boolean;
  showBullets?: boolean;
  className?: string;
}

export function CompactNewsList({
  articles,
  showCategory = false,
  showMeta = true,
  showBullets = false,
  className,
}: CompactNewsListProps) {
  if (articles.length === 0) {
    return null;
  }

  return (
    <ul className={cn("divide-y divide-rule-hairline", className)}>
      {articles.map((article) => (
        <li key={article.id} className="py-3 first:pt-0 last:pb-0">
          <article className="flex items-start gap-2.5">
            {showBullets ? (
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-crimson"
              />
            ) : null}
            <div className="min-w-0 flex-1">
              {showCategory ? (
                <CategoryBadge category={article.category} className="mb-1" />
              ) : null}
              <h3 className="editorial-headline-sm text-foreground">
                <Link
                  href={`/news/${article.slug}`}
                  className="transition-colors hover:text-brand-crimson"
                >
                  {article.title}
                </Link>
              </h3>
              {showMeta ? (
                <ArticleMeta
                  author={article.author}
                  publishedAt={article.publishedAt}
                  language={article.language}
                  showAuthor={false}
                  className="mt-1"
                />
              ) : null}
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
