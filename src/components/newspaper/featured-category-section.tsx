import { cn } from "@/lib/utils";
import type { EditorialArticle } from "@/types/editorial";
import { SectionHeader } from "@/components/layout/editorial-section";
import { VerticalNewsCard } from "@/components/articles/vertical-news-card";
import { HorizontalNewsCard } from "@/components/articles/horizontal-news-card";
import { CompactNewsList } from "@/components/articles/compact-news-list";
import { EmptyState } from "@/components/shared/empty-state";

interface FeaturedCategorySectionProps {
  title: string;
  subtitle?: string;
  categorySlug: string;
  articles: readonly EditorialArticle[];
  layout?: "lead-split" | "grid-plus-list";
  accent?: "crimson" | "navy" | "ink";
  className?: string;
}

export function FeaturedCategorySection({
  title,
  subtitle,
  categorySlug,
  articles,
  layout = "lead-split",
  accent = "crimson",
  className,
}: FeaturedCategorySectionProps) {
  const [leadArticle, ...restArticles] = articles;

  return (
    <div className={cn("space-y-5", className)}>
      <SectionHeader
        title={title}
        subtitle={subtitle}
        href={`/category/${categorySlug}`}
        accent={accent}
      />

      {!leadArticle ? (
        <EmptyState
          title={`No ${title} stories published yet`}
          description="Published articles in this section will appear here automatically."
        />
      ) : layout === "grid-plus-list" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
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
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <VerticalNewsCard
              article={leadArticle}
              aspect="landscape"
              showCategory={false}
            />
          </div>
          <div className="lg:col-span-6">
            {restArticles.slice(0, 3).map((article) => (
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
