import { Suspense, type ReactNode } from "react";
import { primaryNavigation } from "@/config/navigation";
import { getPublicNavigationItems } from "@/features/articles/services/public-article.service";
import { getSiteSettings } from "@/features/advertisements/services/admin-modules.service";
import { findActiveAdsBySlot } from "@/features/advertisements/repositories/advertisement.repository";
import { getPreferredLanguage } from "@/lib/i18n/server-language";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

interface WebsiteLayoutProps {
  children: ReactNode;
}

async function DynamicHeader() {
  const language = await getPreferredLanguage();
  const [navItems, settings] = await Promise.all([
    getPublicNavigationItems(language),
    getSiteSettings().catch(() => null),
  ]);

  return (
    <SiteHeader
      navItems={navItems}
      currentLanguage={language}
      socialLinks={settings?.socialLinks}
    />
  );
}

async function DynamicFooter() {
  const language = await getPreferredLanguage();
  const [navItems, settings, ads] = await Promise.all([
    getPublicNavigationItems(language),
    getSiteSettings().catch(() => null),
    findActiveAdsBySlot().catch(() => ({ footer: undefined })),
  ]);

  return (
    <SiteFooter
      navItems={navItems}
      footerAbout={settings?.footerAbout}
      contactEmail={settings?.contactEmail}
      socialLinks={settings?.socialLinks}
      footerAd={ads.footer}
    />
  );
}

export default function WebsiteLayout({ children }: WebsiteLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<SiteHeader navItems={primaryNavigation} />}>
        <DynamicHeader />
      </Suspense>

      <div className="flex-1">{children}</div>

      <Suspense fallback={<SiteFooter navItems={primaryNavigation} />}>
        <DynamicFooter />
      </Suspense>
    </div>
  );
}
