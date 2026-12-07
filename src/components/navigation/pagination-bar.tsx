import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PaginationMeta } from "@/types";

interface PaginationBarProps {
  pagination: PaginationMeta;
  basePath: string;
  extraParams?: Record<string, string | undefined>;
  className?: string;
}

function buildPageHref(
  basePath: string,
  page: number,
  extraParams?: Record<string, string | undefined>
): string {
  const params = new URLSearchParams();
  if (extraParams) {
    for (const [key, value] of Object.entries(extraParams)) {
      if (value) {
        params.set(key, value);
      }
    }
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function PaginationBar({
  pagination,
  basePath,
  extraParams,
  className,
}: PaginationBarProps) {
  if (pagination.totalPages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex items-center justify-between border-t border-rule-hairline pt-6 text-sm",
        className
      )}
    >
      <div>
        {pagination.hasPrevPage ? (
          <Link
            href={buildPageHref(basePath, pagination.page - 1, extraParams)}
            className="inline-flex items-center gap-1 rounded-sm border border-rule-hairline px-3 py-1.5 font-medium text-foreground transition-colors hover:border-brand-crimson hover:text-brand-crimson"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-sm border border-rule-hairline px-3 py-1.5 font-medium text-ink-muted opacity-50">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </span>
        )}
      </div>

      <span className="text-xs font-medium text-ink-secondary tabular-nums">
        Page {pagination.page} of {pagination.totalPages}
      </span>

      <div>
        {pagination.hasNextPage ? (
          <Link
            href={buildPageHref(basePath, pagination.page + 1, extraParams)}
            className="inline-flex items-center gap-1 rounded-sm border border-rule-hairline px-3 py-1.5 font-medium text-foreground transition-colors hover:border-brand-crimson hover:text-brand-crimson"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-sm border border-rule-hairline px-3 py-1.5 font-medium text-ink-muted opacity-50">
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}
