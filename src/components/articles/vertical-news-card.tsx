import Link from "next/link";
import { cn } from "@/lib/utils";
import type { EditorialArticle } from "@/types/editorial";
import { CategoryBadge } from "@/components/shared/category-badge";
import { ArticleMeta } from "@/components/shared/article-meta";
import { ResponsiveMedia } from "@/components/shared/responsive-media";

interface VerticalNewsCardProps {
  article: EditorialArticle;
  aspect?: "card" | "landscape" | "hero";
  showExcerpt?: boolean;
  showCategory?: boolean;
  showAuthor?: boolean;
  className?: string;
}

export function VerticalNewsCard({
  article,
  aspect = "card",
  showExcerpt = true,
  showCategory = true,
  showAuthor = true,
  className,
}: VerticalNewsCardProps) {
  const articleHref = `/news/${article.slug}`;

  return (
    <article className={cn("group flex flex-col", className)}>
      <Link href={articleHref} className="block">
        <ResponsiveMedia
          media={article.featuredImage}
          fallbackTitle={article.title}
          aspect={aspect}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </Link>

      <div className="mt-3 flex flex-1 flex-col">
        {showCategory ? (
          <div className="mb-1.5 flex items-center gap-2">
            <CategoryBadge category={article.category} />
          </div>
        ) : null}

        <h3 className="editorial-headline-md line-clamp-3 text-foreground">
          <Link
            href={articleHref}
            className="transition-colors hover:text-brand-crimson"
          >
            {article.title}
          </Link>
        </h3>

        {showExcerpt && (article.excerpt || article.subtitle) ? (
          <p className="editorial-deck mt-2 line-clamp-2 text-sm">
            {article.excerpt ?? article.subtitle}
          </p>
        ) : null}

        <ArticleMeta
          author={article.author}
          publishedAt={article.publishedAt}
          language={article.language}
          showAuthor={showAuthor}
          className="mt-auto pt-2.5"
        />
      </div>
    </article>
  );
}
