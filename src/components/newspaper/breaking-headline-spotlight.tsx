import Link from "next/link";
import { ArrowRight, Radio } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EditorialArticle } from "@/types/editorial";
import { ArticleMeta } from "@/components/shared/article-meta";
import { CategoryBadge } from "@/components/shared/category-badge";

interface BreakingHeadlineSpotlightProps {
  articles: readonly EditorialArticle[];
  breakingLabel?: string;
  readMoreLabel?: string;
  className?: string;
}

function secondaryGridClass(count: number): string {
  if (count === 1) return "grid-cols-1";
  if (count === 2) return "grid-cols-1 md:grid-cols-2";
  return "grid-cols-1 md:grid-cols-3";
}

export function BreakingHeadlineSpotlight({
  articles,
  breakingLabel = "Breaking",
  readMoreLabel = "Read story",
  className,
}: BreakingHeadlineSpotlightProps) {
  if (articles.length === 0) {
    return null;
  }

  const [lead, ...others] = articles;
  const secondary = others.slice(0, 3);
  const leadHref = `/news/${lead.slug}`;
  const isNepaliLead = lead.language === "ne";

  return (
    <section
      aria-label="Breaking news spotlight"
      className={cn(
        "border-b-2 border-rule-strong bg-surface-paper",
        className
      )}
    >
      <div className="editorial-container py-6 sm:py-8 lg:py-10">
        <div className="border-t-4 border-brand-crimson bg-background px-5 py-6 shadow-[0_1px_0_0_var(--rule-hairline)] sm:px-8 sm:py-8 lg:px-10 lg:py-9">
          <article className="group border-l-4 border-brand-crimson pl-4 sm:pl-6 lg:pl-8">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-sm bg-breaking-bg px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-breaking-fg">
                <Radio
                  className="h-3.5 w-3.5 animate-pulse motion-reduce:animate-none"
                  aria-hidden="true"
                />
                <span>{breakingLabel}</span>
              </span>

              <span aria-hidden="true" className="h-4 w-px bg-rule-hairline" />

              <CategoryBadge category={lead.category} />
            </div>

            <h2
              className={cn(
                "mt-4 max-w-5xl font-heading font-bold tracking-[-0.025em] text-foreground [font-size:clamp(2rem,4.6vw,3.625rem)]",
                isNepaliLead ? "leading-[1.24]" : "leading-[1.08]"
              )}
            >
              <Link
                href={leadHref}
                className="transition-colors hover:text-brand-crimson hover:underline decoration-brand-crimson/40 underline-offset-8 focus-visible:text-brand-crimson focus-visible:underline"
              >
                {lead.title}
              </Link>
            </h2>

            {lead.subtitle || lead.excerpt ? (
              <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-secondary sm:text-lg line-clamp-3">
                {lead.subtitle ?? lead.excerpt}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-rule-hairline pt-4">
              <ArticleMeta
                author={lead.author}
                publishedAt={lead.publishedAt}
                readingTimeMinutes={lead.readingTimeMinutes}
                language={lead.language}
                showReadingTime
              />

              <Link
                href={leadHref}
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-brand-crimson transition-colors hover:text-brand-crimson-dark"
              >
                <span>{readMoreLabel}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </article>

          {secondary.length > 0 ? (
            <div
              className={cn(
                "mt-6 grid gap-5 border-t border-rule-hairline pt-5 sm:gap-6",
                secondaryGridClass(secondary.length)
              )}
            >
              {secondary.map((article, index) => (
                <article
                  key={article.id}
                  className={cn(
                    "group flex h-full flex-col justify-between gap-2.5",
                    index > 0 &&
                      "border-t border-rule-hairline pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-6"
                  )}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-crimson" aria-hidden="true" />
                      <CategoryBadge category={article.category} />
                    </div>
                    <h3
                      className={cn(
                        "mt-2 font-heading text-lg font-bold tracking-[-0.015em] text-foreground sm:text-xl",
                        article.language === "ne"
                          ? "leading-[1.3]"
                          : "leading-[1.2]"
                      )}
                    >
                      <Link
                        href={`/news/${article.slug}`}
                        className="transition-colors hover:text-brand-crimson"
                      >
                        {article.title}
                      </Link>
                    </h3>
                    {article.subtitle || article.excerpt ? (
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                        {article.subtitle ?? article.excerpt}
                      </p>
                    ) : null}
                  </div>

                  <ArticleMeta
                    author={article.author}
                    publishedAt={article.publishedAt}
                    language={article.language}
                    className="pt-1"
                  />
                </article>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
