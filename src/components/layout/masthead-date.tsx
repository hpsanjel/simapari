"use client";

import { useSyncExternalStore } from "react";
import { Calendar } from "lucide-react";
import { formatCompactMastheadDate, formatMastheadDate } from "@/lib/date";

const emptySubscribe = () => () => {};

export function MastheadDate() {
  const full = useSyncExternalStore(
    emptySubscribe,
    () => formatMastheadDate(new Date(), "en"),
    () => ""
  );
  const compact = useSyncExternalStore(
    emptySubscribe,
    () => formatCompactMastheadDate(new Date(), "en"),
    () => ""
  );

  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-ink-secondary">
      <Calendar
        className="hidden h-3.5 w-3.5 shrink-0 text-brand-crimson md:block"
        aria-hidden="true"
      />
      <span className="truncate sm:hidden">{compact || "\u00A0"}</span>
      <span className="hidden truncate sm:inline">{full || "\u00A0"}</span>
    </span>
  );
}
