import { Suspense } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { NavItem } from "@/config/navigation";
import type { SupportedLanguage } from "@/types";
import { siteConfig } from "@/config/site";
import { getSafeHref } from "@/lib/url";
import { getEditorialDictionary } from "@/lib/i18n/dictionary";
import { EditorialContainer } from "@/components/layout/editorial-container";
import { MastheadDate } from "@/components/layout/masthead-date";
import {
  LanguageSwitcher,
  PrimaryNav,
  SearchBar,
} from "@/components/navigation";
import { BrandLogo } from "@/components/shared";

interface SiteHeaderProps {
  navItems: readonly NavItem[];
  currentLanguage?: SupportedLanguage;
  socialLinks?: {
    facebook?: string;
    x?: string;
    youtube?: string;
  };
}

function PrimaryNavFallback({ items }: { items: readonly NavItem[] }) {
  return (
    <nav
      aria-label="Primary categories"
      className="flex items-center gap-1 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {items.map((item) => (
        <Link
          key={item.slug}
          href={item.href}
          className="shrink-0 border-b-2 border-transparent px-3 py-2 text-sm font-semibold tracking-tight text-foreground whitespace-nowrap"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function SiteHeader({
  navItems,
  currentLanguage = siteConfig.defaultLanguage,
  socialLinks,
}: SiteHeaderProps) {
  const dict = getEditorialDictionary(currentLanguage);
  const fb = getSafeHref(socialLinks?.facebook, siteConfig.socialLinks.facebook);
  const xLink = getSafeHref(socialLinks?.x, siteConfig.socialLinks.x);
  const yt = getSafeHref(socialLinks?.youtube, siteConfig.socialLinks.youtube);

  return (
    <header className="sticky top-0 z-40 border-b border-rule-hairline bg-background/95 backdrop-blur-sm">
      <div className="border-b border-rule-hairline bg-surface-paper">
        <EditorialContainer className="flex flex-wrap items-center justify-between gap-2 py-1.5">
          <MastheadDate />

          <div className="flex items-center gap-3 text-xs text-ink-secondary">
            <div className="hidden items-center gap-3 sm:flex">
              <a
                href={fb}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-brand-crimson"
              >
                Facebook
              </a>
              <a
                href={xLink}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-brand-crimson"
              >
                X
              </a>
              <a
                href={yt}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-brand-crimson"
              >
                YouTube
              </a>
            </div>
            <LanguageSwitcher
              currentLanguage={currentLanguage}
              persistPreference
            />
          </div>
        </EditorialContainer>
      </div>

      <EditorialContainer className="flex items-center justify-between gap-4 py-3.5">
        <BrandLogo variant="masthead" showTagline />

        <div className="flex items-center gap-2">
          <SearchBar
            placeholder={dict.searchPlaceholder}
            className="hidden md:flex"
          />
          <Link
            href="/search"
            aria-label="Search articles"
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-rule-hairline text-foreground transition-colors hover:bg-surface-elevated md:hidden"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </EditorialContainer>

      <div className="border-t border-rule-hairline bg-background">
        <EditorialContainer>
          <Suspense fallback={<PrimaryNavFallback items={navItems} />}>
            <PrimaryNav items={navItems} />
          </Suspense>
        </EditorialContainer>
      </div>
    </header>
  );
}
