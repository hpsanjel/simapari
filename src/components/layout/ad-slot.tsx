import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Megaphone } from "lucide-react";
import { isUnconfiguredExternalImage, isValidImageSrc } from "@/lib/images";
import { isSafeHttpUrl } from "@/lib/url";
import { cn } from "@/lib/utils";

export interface AdSlotData {
  id: string;
  title: string;
  imageUrl?: string;
  mobileImageUrl?: string;
  targetUrl?: string;
  altText?: string;
}

interface AdSlotProps {
  variant: "leaderboard" | "rectangle" | "sidebar" | "inline";
  ad?: AdSlotData;
  label?: string;
  contactEmail?: string;
  className?: string;
}

const VARIANT_CONFIG: Record<
  AdSlotProps["variant"],
  {
    wrapper: string;
    desktopAspect: string;
    mobileAspect: string;
    desktopSizes: string;
    sizeHint: string;
    isWide: boolean;
  }
> = {
  leaderboard: {
    wrapper: "w-full max-w-[970px] mx-auto",
    desktopAspect: "md:aspect-[970/90]",
    mobileAspect: "aspect-[16/5]",
    desktopSizes: "(max-width: 768px) 100vw, 970px",
    sizeHint: "970×90 · Mobile 320×100",
    isWide: true,
  },
  inline: {
    wrapper: "w-full max-w-[840px] mx-auto",
    desktopAspect: "md:aspect-[728/90]",
    mobileAspect: "aspect-[16/5]",
    desktopSizes: "(max-width: 768px) 100vw, 840px",
    sizeHint: "728×90 · Mobile 320×100",
    isWide: true,
  },
  sidebar: {
    wrapper: "w-full max-w-[336px] mx-auto",
    desktopAspect: "aspect-[6/5]",
    mobileAspect: "aspect-[6/5]",
    desktopSizes: "(max-width: 768px) 100vw, 336px",
    sizeHint: "336×280",
    isWide: false,
  },
  rectangle: {
    wrapper: "w-full max-w-[336px] mx-auto",
    desktopAspect: "aspect-[6/5]",
    mobileAspect: "aspect-[6/5]",
    desktopSizes: "(max-width: 768px) 100vw, 336px",
    sizeHint: "336×280",
    isWide: false,
  },
};

export function AdSlot({
  variant,
  ad,
  label = "Advertisement",
  contactEmail = "newsroom@simapari.com",
  className,
}: AdSlotProps) {
  const cfg = VARIANT_CONFIG[variant];
  const hasDesktopImg = Boolean(ad?.imageUrl && isValidImageSrc(ad.imageUrl));
  const hasMobileImg = Boolean(
    ad?.mobileImageUrl && isValidImageSrc(ad.mobileImageUrl)
  );
  const hasAnyImage = hasDesktopImg || hasMobileImg;
  const hasTarget = Boolean(
    ad?.targetUrl && isSafeHttpUrl(ad.targetUrl, { allowRelative: true })
  );

  // 1. Active image creative (responsive desktop + optional mobile banner)
  if (ad && hasAnyImage) {
    const mediaBody = (
      <div className="w-full overflow-hidden rounded-sm border border-rule-hairline bg-surface-paper">
        {hasDesktopImg && ad.imageUrl ? (
          <div
            className={cn(
              "relative w-full overflow-hidden",
              hasMobileImg
                ? cn("hidden md:block", cfg.desktopAspect)
                : cn(cfg.mobileAspect, cfg.desktopAspect)
            )}
          >
            <Image
              src={ad.imageUrl}
              alt={ad.altText || ad.title}
              fill
              unoptimized={isUnconfiguredExternalImage(ad.imageUrl)}
              className="object-contain"
              sizes={cfg.desktopSizes}
            />
          </div>
        ) : null}

        {hasMobileImg && ad.mobileImageUrl ? (
          <div
            className={cn(
              "relative mx-auto w-full overflow-hidden",
              cfg.isWide ? "max-w-[420px]" : "max-w-[336px]",
              cfg.mobileAspect,
              hasDesktopImg ? "md:hidden" : ""
            )}
          >
            <Image
              src={ad.mobileImageUrl}
              alt={ad.altText || ad.title}
              fill
              unoptimized={isUnconfiguredExternalImage(ad.mobileImageUrl)}
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 420px"
            />
          </div>
        ) : null}
      </div>
    );

    return (
      <aside aria-label={label} className={cn(cfg.wrapper, className)}>
        <div className="mb-1 flex items-center justify-between px-0.5">
          <span className="text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            {label}
          </span>
        </div>
        {hasTarget && ad.targetUrl ? (
          <Link
            href={ad.targetUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="block transition-opacity hover:opacity-95"
          >
            {mediaBody}
          </Link>
        ) : (
          mediaBody
        )}
      </aside>
    );
  }

  // 2. Active text-only sponsor placement (no creative image uploaded)
  if (ad) {
    const textInner = (
      <div className="flex min-h-[96px] w-full flex-col items-center justify-center rounded-sm border border-rule-hairline bg-surface-paper px-5 py-4 text-center">
        <span className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-ink-muted">
          Sponsored
        </span>
        <span className="mt-1 font-heading text-base font-bold text-foreground">
          {ad.title}
        </span>
        {hasTarget ? (
          <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-crimson">
            Visit Sponsor
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        ) : null}
      </div>
    );

    return (
      <aside aria-label={label} className={cn(cfg.wrapper, className)}>
        {hasTarget && ad.targetUrl ? (
          <Link
            href={ad.targetUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="block transition-colors hover:border-brand-crimson/50"
          >
            {textInner}
          </Link>
        ) : (
          textInner
        )}
      </aside>
    );
  }

  // 3. Attractive "Advertise with Us" promo box when slot is vacant
  const inquiryHref = `mailto:${contactEmail}?subject=${encodeURIComponent(
    `Advertising Inquiry — Simapari (${variant})`
  )}`;

  if (cfg.isWide) {
    return (
      <aside
        aria-label={`Advertise with Simapari (${variant})`}
        className={cn(cfg.wrapper, className)}
      >
        <a
          href={inquiryHref}
          className="group relative flex flex-col justify-between gap-3 overflow-hidden rounded-sm border border-rule-hairline border-l-[3px] border-l-brand-crimson bg-gradient-to-r from-surface-paper via-background to-surface-elevated/80 px-4 py-3.5 transition-all hover:border-brand-crimson/50 hover:shadow-sm sm:flex-row sm:items-center sm:px-6 sm:py-4"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-brand-crimson/[0.05] transition-transform duration-300 group-hover:scale-125" />

          <div className="relative flex items-start gap-3 sm:items-center">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-brand-crimson/10 text-brand-crimson">
              <Megaphone className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[0.625rem] font-bold uppercase tracking-[0.16em] text-brand-crimson">
                  Advertise With Simapari
                </span>
                <span className="rounded-sm border border-rule-hairline bg-background/80 px-1.5 py-0.5 text-[0.625rem] font-medium text-ink-muted tabular-nums">
                  {cfg.sizeHint}
                </span>
              </div>
              <p className="mt-0.5 font-heading text-sm font-bold text-foreground sm:text-base">
                Put your brand in front of engaged Nepali &amp; global readers
              </p>
            </div>
          </div>

          <span className="relative ml-12 inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-sm bg-brand-crimson px-3.5 py-2 text-xs font-semibold text-white transition-colors group-hover:bg-brand-crimson-dark sm:ml-0 sm:self-center">
            Book This Space
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </a>
      </aside>
    );
  }

  return (
    <aside
      aria-label={`Advertise with Simapari (${variant})`}
      className={cn(cfg.wrapper, className)}
    >
      <a
        href={inquiryHref}
        className="group relative flex min-h-[250px] flex-col justify-between overflow-hidden rounded-sm border border-rule-hairline border-t-[3px] border-t-brand-crimson bg-gradient-to-b from-surface-paper via-background to-surface-elevated/90 p-5 transition-all hover:border-brand-crimson/50 hover:shadow-sm"
      >
        <div className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-brand-crimson/[0.06] transition-transform duration-300 group-hover:scale-125" />

        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-brand-crimson/10 text-brand-crimson">
              <Megaphone className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-[0.625rem] font-bold uppercase tracking-[0.16em] text-brand-crimson">
              Sponsor Space
            </span>
          </div>
          <span className="rounded-sm border border-rule-hairline bg-background/80 px-1.5 py-0.5 text-[0.625rem] font-medium text-ink-muted tabular-nums">
            {cfg.sizeHint}
          </span>
        </div>

        <div className="relative my-4">
          <h3 className="font-heading text-lg font-bold leading-snug text-foreground">
            Feature Your Brand Here
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
            High-visibility placement alongside Simapari’s top stories on desktop and mobile.
          </p>
        </div>

        <div className="relative">
          <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-brand-crimson px-4 py-2 text-xs font-semibold text-white transition-colors group-hover:bg-brand-crimson-dark">
            Advertise With Us
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </div>
      </a>
    </aside>
  );
}
