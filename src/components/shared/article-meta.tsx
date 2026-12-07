import Link from "next/link";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatEditorialDate } from "@/lib/date";
import type { AuthorSummary } from "@/types/editorial";
import type { SupportedLanguage } from "@/types";

interface ArticleMetaProps {
  author?: AuthorSummary;
  publishedAt: string;
  readingTimeMinutes?: number;
  language?: SupportedLanguage;
  showAuthor?: boolean;
  showReadingTime?: boolean;
  className?: string;
}

export function ArticleMeta({
  author,
  publishedAt,
  readingTimeMinutes,
  language = "en",
  showAuthor = true,
  showReadingTime = false,
  className,
}: ArticleMetaProps) {
  const formattedDate = formatEditorialDate(publishedAt, language);

  return (
    <div
      className={cn(
        "editorial-meta flex flex-wrap items-center gap-x-2.5 gap-y-1",
        className
      )}
    >
      {showAuthor && author && (
        <>
          <Link
            href={`/author/${author.slug}`}
            className="font-semibold text-foreground transition-colors hover:text-brand-crimson"
          >
            {author.name}
          </Link>
          <span aria-hidden="true" className="text-rule-hairline">
            /
          </span>
        </>
      )}
      <time dateTime={publishedAt}>{formattedDate}</time>
      {showReadingTime && readingTimeMinutes ? (
        <>
          <span aria-hidden="true" className="text-rule-hairline">
            •
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {readingTimeMinutes} min read
          </span>
        </>
      ) : null}
    </div>
  );
}
