"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ShareButtonsProps {
  title: string;
  url: string;
  className?: string;
}

export function ShareButtons({ title, url, className }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      aria-label="Share article"
      className={cn("flex flex-wrap items-center gap-2 text-xs", className)}
    >
      <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.06em] text-ink-muted">
        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        Share
      </span>

      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-sm border border-rule-hairline px-2.5 py-1 font-medium text-foreground transition-colors hover:border-brand-crimson hover:text-brand-crimson"
      >
        Facebook
      </a>

      <a
        href={`https://x.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-sm border border-rule-hairline px-2.5 py-1 font-medium text-foreground transition-colors hover:border-brand-crimson hover:text-brand-crimson"
      >
        X
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1 rounded-sm border border-rule-hairline px-2.5 py-1 font-medium text-foreground transition-colors hover:border-brand-crimson hover:text-brand-crimson"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Copied
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Copy link
          </>
        )}
      </button>
    </div>
  );
}
