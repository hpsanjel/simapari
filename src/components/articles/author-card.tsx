import Link from "next/link";
import { FileText, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AuthorSummary } from "@/types/editorial";
import { AuthorAvatar } from "@/components/shared/author-avatar";

interface AuthorCardProps {
  author: AuthorSummary;
  variant?: "card" | "compact";
  className?: string;
}

export function AuthorCard({
  author,
  variant = "card",
  className,
}: AuthorCardProps) {
  const authorHref = `/author/${author.slug}`;

  return (
    <article
      className={cn(
        "flex items-start gap-4 rounded-sm border border-rule-hairline bg-background p-4 sm:p-5",
        variant === "compact" && "p-3.5",
        className
      )}
    >
      <Link href={authorHref} className="shrink-0">
        <AuthorAvatar
          name={author.name}
          avatarUrl={author.avatarUrl}
          size={variant === "compact" ? "md" : "lg"}
        />
      </Link>

      <div className="min-w-0 flex-1">
        <h3 className="font-heading text-base font-bold text-foreground sm:text-lg">
          <Link
            href={authorHref}
            className="transition-colors hover:text-brand-crimson"
          >
            {author.name}
          </Link>
        </h3>
        {author.roleTitle ? (
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-crimson">
            {author.roleTitle}
          </p>
        ) : null}
        {variant === "card" && author.bio ? (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-secondary">
            {author.bio}
          </p>
        ) : null}
        <div className="editorial-meta mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1">
          {typeof author.articleCount === "number" ? (
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              {author.articleCount} stories
            </span>
          ) : null}
          {author.email ? (
            <a
              href={`mailto:${author.email}`}
              className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {author.email}
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
