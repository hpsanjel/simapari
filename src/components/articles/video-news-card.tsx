import Link from "next/link";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import type { VideoArticle } from "@/types/editorial";
import { CategoryBadge } from "@/components/shared/category-badge";
import { ArticleMeta } from "@/components/shared/article-meta";
import { ResponsiveMedia } from "@/components/shared/responsive-media";

interface VideoNewsCardProps {
  article: VideoArticle;
  layout?: "grid" | "spotlight";
  className?: string;
}

export function VideoNewsCard({
  article,
  layout = "grid",
  className,
}: VideoNewsCardProps) {
  const articleHref = `/news/${article.slug}`;

  if (layout === "spotlight") {
    return (
      <article
        className={cn(
          "group grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-8",
          className
        )}
      >
        <Link href={articleHref} className="relative block lg:col-span-7">
          <ResponsiveMedia
            media={article.featuredImage}
            fallbackTitle={article.title}
            aspect="video"
            sizes="(max-width: 1024px) 100vw, 58vw"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-sm bg-black/80 px-2.5 py-1 text-xs font-semibold text-white transition-colors group-hover:bg-brand-crimson"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span className="tabular-nums">{article.durationLabel}</span>
          </span>
        </Link>

        <div className="lg:col-span-5">
          <CategoryBadge category={article.category} className="mb-2" />
          <h3 className="editorial-headline-lg line-clamp-3 text-foreground">
            <Link
              href={articleHref}
              className="transition-colors hover:text-brand-crimson"
            >
              {article.title}
            </Link>
          </h3>
          {article.excerpt || article.subtitle ? (
            <p className="editorial-deck mt-2.5 line-clamp-3">
              {article.excerpt ?? article.subtitle}
            </p>
          ) : null}
          <ArticleMeta
            publishedAt={article.publishedAt}
            language={article.language}
            showAuthor={false}
            className="mt-3"
          />
        </div>
      </article>
    );
  }

  return (
    <article className={cn("group flex flex-col", className)}>
      <Link href={articleHref} className="relative block">
        <ResponsiveMedia
          media={article.featuredImage}
          fallbackTitle={article.title}
          aspect="video"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-sm bg-black/80 px-2 py-1 text-xs font-semibold text-white transition-colors group-hover:bg-brand-crimson"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span className="tabular-nums">{article.durationLabel}</span>
        </span>
      </Link>

      <div className="mt-3">
        <CategoryBadge category={article.category} className="mb-1" />
        <h3 className="editorial-headline-sm line-clamp-2 text-foreground">
          <Link
            href={articleHref}
            className="transition-colors hover:text-brand-crimson"
          >
            {article.title}
          </Link>
        </h3>
        <ArticleMeta
          publishedAt={article.publishedAt}
          language={article.language}
          showAuthor={false}
          className="mt-1.5"
        />
      </div>
    </article>
  );
}
