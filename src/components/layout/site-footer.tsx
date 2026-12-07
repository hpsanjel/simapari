import Link from "next/link";
import type { NavItem } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { getSafeHref } from "@/lib/url";
import { AdSlot, type AdSlotData } from "@/components/layout/ad-slot";
import { EditorialContainer } from "@/components/layout/editorial-container";
import { BrandLogo } from "@/components/shared";

interface SiteFooterProps {
	navItems: readonly NavItem[];
	footerAbout?: string;
	contactEmail?: string;
	socialLinks?: {
		facebook?: string;
		x?: string;
		youtube?: string;
	};
	footerAd?: AdSlotData;
}

export function SiteFooter({ navItems, footerAbout = siteConfig.description, contactEmail = "newsroom@simapari.com", socialLinks, footerAd }: SiteFooterProps) {
	const categoryLinks = navItems.filter((item) => item.slug !== "home");
	const fb = getSafeHref(socialLinks?.facebook, siteConfig.socialLinks.facebook);
	const xLink = getSafeHref(socialLinks?.x, siteConfig.socialLinks.x);
	const yt = getSafeHref(socialLinks?.youtube, siteConfig.socialLinks.youtube);

	return (
		<footer className="mt-auto border-t-2 border-rule-strong bg-surface-paper">
			<EditorialContainer className="py-10 sm:py-12">
				<div className="mb-8">
					<AdSlot variant="leaderboard" ad={footerAd} contactEmail={contactEmail} />
				</div>

				<div className="grid grid-cols-1 gap-8 md:grid-cols-12">
					<div className="md:col-span-5">
						<BrandLogo variant="footer" />
						{/* <BrandLogo variant="footer" showTagline /> */}
						<p className="mt-4 max-w-md text-sm leading-relaxed text-ink-secondary">{footerAbout}</p>
						<p className="mt-3 text-xs text-ink-muted">
							Newsroom Desk:{" "}
							<a href={`mailto:${contactEmail}`} className="font-medium text-foreground underline underline-offset-4 hover:text-brand-crimson">
								{contactEmail}
							</a>
						</p>
					</div>

					<div className="md:col-span-4">
						<h2 className="text-xs font-bold uppercase tracking-[0.12em] text-foreground">Sections</h2>
						<ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
							{categoryLinks.map((item) => (
								<li key={item.slug}>
									<Link href={item.href} className="text-ink-secondary transition-colors hover:text-brand-crimson">
										{item.label}
									</Link>
								</li>
							))}
						</ul>
					</div>

					<div className="md:col-span-3">
						<h2 className="text-xs font-bold uppercase tracking-[0.12em] text-foreground">Explore &amp; Connect</h2>
						<ul className="mt-3 space-y-2 text-sm text-ink-secondary">
							<li>
								<Link href="/search" className="transition-colors hover:text-brand-crimson">
									Archive &amp; Search
								</Link>
							</li>
							<li>
								<a href={fb} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-brand-crimson">
									Facebook
								</a>
							</li>
							<li>
								<a href={xLink} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-brand-crimson">
									X (Twitter)
								</a>
							</li>
							<li>
								<a href={yt} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-brand-crimson">
									YouTube
								</a>
							</li>
						</ul>
					</div>
				</div>

				<div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-rule-hairline pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
					<p>© {siteConfig.name}. All rights reserved.</p>
					<p>
						Technical support:{" "}
						<a href="https://www.sanjeltech.com" target="_blank" rel="noopener noreferrer" className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-brand-crimson">
							Hari Prasad Sanjel
						</a>
					</p>
					<p>Independent Bilingual Journalism — Nepali &amp; English</p>
				</div>
			</EditorialContainer>
		</footer>
	);
}
