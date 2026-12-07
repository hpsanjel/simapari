"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { Radio } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BreakingNewsItem } from "@/types/editorial";

interface BreakingNewsBannerProps {
  items: readonly BreakingNewsItem[];
  label?: string;
  className?: string;
}

export function BreakingNewsBanner({
  items,
  label = "Breaking",
  className,
}: BreakingNewsBannerProps) {
  const [touchPaused, setTouchPaused] = useState(false);

  if (items.length === 0) {
    return null;
  }

  const durationSeconds = Math.max(20, items.length * 8);
  const marqueeStyle = {
    "--marquee-duration": `${durationSeconds}s`,
  } as CSSProperties;

  const renderTrack = (duplicate = false) => (
    <ul
      aria-hidden={duplicate || undefined}
      className="flex min-w-full shrink-0 items-center gap-6 pr-6 text-sm font-semibold text-foreground"
    >
      {items.map((item, index) => (
        <li
          key={duplicate ? `${item.id}-dup` : item.id}
          className={cn(
            "flex shrink-0 items-center gap-2 whitespace-nowrap",
            index > 0 && "border-l border-rule-hairline pl-6"
          )}
        >
          {item.categoryName ? (
            <span className="text-[0.6875rem] font-bold uppercase tracking-[0.06em] text-brand-crimson">
              {item.categoryName}
            </span>
          ) : null}
          <Link
            href={item.href}
            tabIndex={duplicate ? -1 : undefined}
            className="transition-colors hover:text-brand-crimson hover:underline underline-offset-4 focus-visible:text-brand-crimson focus-visible:underline"
          >
            {item.title}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div
      role="region"
      aria-label="Breaking news"
      className={cn(
        "border-y border-rule-hairline bg-surface-paper",
        className
      )}
    >
      <div className="editorial-container flex items-center gap-3 py-2 sm:gap-4 sm:py-2.5">
        <div className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-breaking-bg px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.09em] text-breaking-fg">
          <Radio
            className="h-3.5 w-3.5 animate-pulse motion-reduce:animate-none"
            aria-hidden="true"
          />
          <span>{label}</span>
        </div>

        <div
          data-paused={touchPaused ? "true" : "false"}
          onTouchStart={() => setTouchPaused(true)}
          onTouchEnd={() => setTouchPaused(false)}
          onTouchCancel={() => setTouchPaused(false)}
          style={marqueeStyle}
          className="breaking-marquee relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-12px),transparent)]"
        >
          <div className="breaking-marquee-track">
            {renderTrack(false)}
            {renderTrack(true)}
          </div>
        </div>
      </div>
    </div>
  );
}
