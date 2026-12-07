import Link from "next/link";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import type { VideoArticle } from "@/types/editorial";
import { CategoryBadge } from "@/components/shared/category-badge";
import { ArticleMeta } from "@/components/shared/article-meta";
import { ResponsiveMedia } from "@/components/shared/responsive-media";

interface VideoNewsCardProps {
  article: VideoArticle;
  className?: string;
}

export function VideoNewsCard({ article, className }: VideoNewsCardProps) {
  const articleHref = `/news/${article.slug}`;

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
