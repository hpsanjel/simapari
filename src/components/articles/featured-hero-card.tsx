import Link from "next/link";
import { cn } from "@/lib/utils";
import type { EditorialArticle } from "@/types/editorial";
import { CategoryBadge } from "@/components/shared/category-badge";
import { ArticleMeta } from "@/components/shared/article-meta";
import { ResponsiveMedia } from "@/components/shared/responsive-media";

interface FeaturedHeroCardProps {
  article: EditorialArticle;
  priority?: boolean;
  variant?: "overlay" | "editorial";
  className?: string;
}

export function FeaturedHeroCard({
  article,
  priority = false,
  variant = "editorial",
  className,
}: FeaturedHeroCardProps) {
  const articleHref = `/news/${article.slug}`;

  if (variant === "overlay") {
    return (
      <article
        className={cn(
          "group relative overflow-hidden rounded-sm border border-rule-hairline bg-foreground",
          className
        )}
      >
        <Link href={articleHref} className="block">
          <ResponsiveMedia
            media={article.featuredImage}
            fallbackTitle={article.title}
            aspect="hero"
            priority={priority}
            sizes="(max-width: 1024px) 100vw, 65vw"
            className="rounded-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              {article.isBreaking ? (
                <span className="rounded-sm bg-breaking-bg px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-[0.08em] text-breaking-fg">
                  Breaking
                </span>
              ) : null}
              <span className="text-[0.6875rem] font-bold uppercase tracking-[0.08em] text-white/90">
                {article.category.name}
              </span>
            </div>
            <h2 className="editorial-display mt-2 text-white transition-colors group-hover:text-white/90">
              {article.title}
            </h2>
            {article.subtitle ? (
              <p className="mt-2 line-clamp-2 max-w-2xl text-sm text-white/85 sm:text-base">
                {article.subtitle}
              </p>
            ) : null}
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article
      className={cn(
        "group flex flex-col border-b border-rule-hairline pb-5",
        className
      )}
    >
      <Link href={articleHref} className="block">
        <ResponsiveMedia
          media={article.featuredImage}
          fallbackTitle={article.title}
          aspect="hero"
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 62vw"
        />
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        {article.isBreaking ? (
          <span className="rounded-sm bg-breaking-bg px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-[0.08em] text-breaking-fg">
            Breaking
          </span>
        ) : null}
        <CategoryBadge category={article.category} />
      </div>

      <h2 className="editorial-display mt-2.5 text-foreground">
        <Link
          href={articleHref}
          className="transition-colors hover:text-brand-crimson"
        >
          {article.title}
        </Link>
      </h2>

      {article.subtitle || article.excerpt ? (
        <p className="editorial-deck mt-2.5 line-clamp-3">
          {article.subtitle ?? article.excerpt}
        </p>
      ) : null}

      <ArticleMeta
        author={article.author}
        publishedAt={article.publishedAt}
        readingTimeMinutes={article.readingTimeMinutes}
        language={article.language}
        showReadingTime
        className="mt-3"
      />
    </article>
  );
}
