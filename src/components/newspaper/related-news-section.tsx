import { cn } from "@/lib/utils";
import type { EditorialArticle } from "@/types/editorial";
import { SectionHeader } from "@/components/layout/editorial-section";
import { ThreeColumnNewsGrid } from "@/components/newspaper/news-grids";

interface RelatedNewsSectionProps {
  articles: readonly EditorialArticle[];
  title?: string;
  viewAllHref?: string;
  className?: string;
}

export function RelatedNewsSection({
  articles,
  title = "Related Stories",
  viewAllHref,
  className,
}: RelatedNewsSectionProps) {
  if (articles.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={title}
      className={cn("space-y-5 border-t-2 border-rule-strong pt-6", className)}
    >
      <SectionHeader title={title} href={viewAllHref} />
      <ThreeColumnNewsGrid articles={articles.slice(0, 3)} showExcerpt={false} />
    </section>
  );
}
