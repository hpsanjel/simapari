import { cn } from "@/lib/utils";
import type { EditorialArticle } from "@/types/editorial";
import { VerticalNewsCard } from "@/components/articles/vertical-news-card";

interface BaseNewsGridProps {
  articles: readonly EditorialArticle[];
  showExcerpt?: boolean;
  showCategory?: boolean;
  showAuthor?: boolean;
  className?: string;
}

const COLUMN_CLASSES = {
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
} as const;

function NewsGrid({
  columns,
  articles,
  showExcerpt = true,
  showCategory = true,
  showAuthor = true,
  className,
}: BaseNewsGridProps & { columns: 2 | 3 | 4 }) {
  if (articles.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "grid gap-6",
        COLUMN_CLASSES[columns],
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
