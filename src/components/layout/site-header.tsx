import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import type { NavItem } from "@/config/navigation";
import type { SupportedLanguage } from "@/types";
import { siteConfig } from "@/config/site";
import { getSafeHref } from "@/lib/url";
import { getEditorialDictionary } from "@/lib/i18n/dictionary";
import { EditorialContainer } from "@/components/layout/editorial-container";
import { MastheadDate } from "@/components/layout/masthead-date";
import { SiteHeaderScroll } from "@/components/layout/site-header-scroll";
import { LanguageSwitcher, PrimaryNav, SearchBar } from "@/components/navigation";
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
		<nav aria-label="Primary categories" className="flex items-center gap-1 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
			{items.map((item) => (
				<Link key={item.slug} href={item.href} className="shrink-0 border-b-2 border-transparent px-3 py-2 text-sm font-semibold tracking-tight text-foreground whitespace-nowrap">
					{item.label}
				</Link>
			))}
		</nav>
	);
}

export function SiteHeader({ navItems, currentLanguage = siteConfig.defaultLanguage, socialLinks }: SiteHeaderProps) {
	const dict = getEditorialDictionary(currentLanguage);
	const fb = getSafeHref(socialLinks?.facebook, siteConfig.socialLinks.facebook);
	const yt = getSafeHref(socialLinks?.youtube, siteConfig.socialLinks.youtube);

	return (
		<SiteHeaderScroll>
			<div className="border-b border-rule-hairline bg-surface-paper">
				<EditorialContainer className="flex items-center justify-between gap-2 py-1.5">
					<div className="flex min-w-0 items-center">
						<Link
							href="/"
							aria-label="Simapari Home"
							className="invisible pointer-events-none mr-0 inline-flex max-w-0 shrink-0 items-center overflow-hidden opacity-0 transition-[max-width,opacity,margin,visibility] duration-300 ease-out group-data-[scrolled=true]/header:visible group-data-[scrolled=true]/header:pointer-events-auto group-data-[scrolled=true]/header:mr-2 group-data-[scrolled=true]/header:max-w-[3rem] group-data-[scrolled=true]/header:opacity-100 motion-reduce:transition-none md:hidden"
						>
							<Image src="/logos/simapari-logo.png" alt="Simapari" width={257} height={205} className="h-6 w-auto shrink-0 object-contain" />
						</Link>
						<MastheadDate />
					</div>

					<div className="flex shrink-0 items-center text-xs text-ink-secondary">
						<div className="mr-3 hidden items-center gap-3 sm:flex">
							<a href={fb} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-brand-crimson">
								Facebook
							</a>

							<a href={yt} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-brand-crimson">
								YouTube
							</a>
						</div>
						<LanguageSwitcher currentLanguage={currentLanguage} persistPreference />
						<Link
							href="/search"
							aria-label="Search articles"
							className="invisible pointer-events-none ml-0 inline-flex h-7 w-7 max-w-0 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-transparent bg-background text-foreground opacity-0 transition-[max-width,opacity,margin,visibility,border-color] duration-300 ease-out hover:bg-surface-elevated group-data-[scrolled=true]/header:visible group-data-[scrolled=true]/header:pointer-events-auto group-data-[scrolled=true]/header:ml-2 group-data-[scrolled=true]/header:max-w-[1.75rem] group-data-[scrolled=true]/header:border-rule-hairline group-data-[scrolled=true]/header:opacity-100 motion-reduce:transition-none md:hidden"
						>
							<Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
						</Link>
					</div>
				</EditorialContainer>
			</div>

			<div className="grid grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity,visibility] duration-300 ease-out group-data-[scrolled=true]/header:max-md:invisible group-data-[scrolled=true]/header:max-md:pointer-events-none group-data-[scrolled=true]/header:max-md:grid-rows-[0fr] group-data-[scrolled=true]/header:max-md:opacity-0 motion-reduce:transition-none">
				<div className="overflow-hidden">
					<EditorialContainer className="flex items-center justify-between gap-3 py-2 md:gap-4 md:py-3.5">
						<div className="shrink-0">
							<BrandLogo variant="masthead" />
						</div>

						<div className="flex min-w-0 flex-1 items-center justify-end gap-2">
							<SearchBar placeholder={dict.searchPlaceholder} />
						</div>
					</EditorialContainer>
				</div>
			</div>

			<div className="border-t border-rule-hairline bg-background">
				<EditorialContainer>
					<Suspense fallback={<PrimaryNavFallback items={navItems} />}>
						<PrimaryNav items={navItems} />
					</Suspense>
				</EditorialContainer>
			</div>
		</SiteHeaderScroll>
	);
}
