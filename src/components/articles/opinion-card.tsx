import Link from "next/link";
import { Quote } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EditorialArticle } from "@/types/editorial";
import { formatEditorialDate } from "@/lib/date";
import { AuthorAvatar } from "@/components/shared/author-avatar";

interface OpinionCardProps {
  article: EditorialArticle;
  className?: string;
}

export function OpinionCard({ article, className }: OpinionCardProps) {
  const articleHref = `/news/${article.slug}`;
  const authorHref = `/author/${article.author.slug}`;

  return (
    <article
      className={cn(
        "group flex flex-col justify-between rounded-sm border border-rule-hairline border-t-2 border-t-brand-navy bg-surface-paper p-5",
        className
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[0.6875rem] font-bold uppercase tracking-[0.09em] text-brand-navy">
            Opinion
          </span>
          <Quote className="h-4 w-4 text-brand-navy/40" aria-hidden="true" />
        </div>

        <h3 className="editorial-headline-md mt-3 text-foreground">
          <Link
            href={articleHref}
            className="transition-colors hover:text-brand-navy"
          >
            {article.title}
          </Link>
        </h3>

        {article.excerpt || article.subtitle ? (
          <p className="editorial-deck mt-2 line-clamp-3 text-sm">
            {article.excerpt ?? article.subtitle}
          </p>
        ) : null}
      </div>

      <div className="mt-5 flex items-center gap-3 border-t border-rule-hairline pt-3.5">
        <Link href={authorHref} className="shrink-0">
          <AuthorAvatar
            name={article.author.name}
            avatarUrl={article.author.avatarUrl}
            size="sm"
            tone="navy"
          />
        </Link>
        <div className="min-w-0">
          <Link
            href={authorHref}
            className="block truncate text-sm font-semibold text-foreground transition-colors hover:text-brand-navy"
          >
            {article.author.name}
          </Link>
          <p className="editorial-meta truncate">
            {article.author.roleTitle
              ? `${article.author.roleTitle} • `
              : ""}
            <time dateTime={article.publishedAt}>
              {formatEditorialDate(article.publishedAt, article.language)}
            </time>
          </p>
        </div>
      </div>
    </article>
  );
}
