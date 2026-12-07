"use client";

import { useSyncExternalStore } from "react";
import { Calendar } from "lucide-react";
import { formatMastheadDate } from "@/lib/date";

const emptySubscribe = () => () => {};

export function MastheadDate() {
  const formatted = useSyncExternalStore(
    emptySubscribe,
    () => formatMastheadDate(new Date(), "en"),
    () => ""
  );

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
      <Calendar className="h-3.5 w-3.5 text-brand-crimson" aria-hidden="true" />
      <span>{formatted || "\u00A0"}</span>
    </span>
  );
}
