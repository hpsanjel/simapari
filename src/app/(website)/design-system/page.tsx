import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCurrentSession } from "@/server/auth/session";
import { primaryNavigation } from "@/config/navigation";
import {
  PREVIEW_ARTICLES,
  PREVIEW_AUTHORS,
  PREVIEW_BREAKING,
  PREVIEW_VIDEOS,
} from "@/constants/design-system-preview";
import {
  AdSlot,
  EditorialContainer,
  EditorialSection,
  SectionHeader,
} from "@/components/layout";
import {
  BreadcrumbNav,
  LanguageSwitcher,
  PrimaryNav,
  SearchBar,
} from "@/components/navigation";
import { BrandLogo } from "@/components/shared";
import {
  AuthorCard,
  CompactNewsList,
  FeaturedHeroCard,
  HorizontalNewsCard,
  OpinionCard,
  VideoNewsCard,
} from "@/components/articles";
import {
  BreakingNewsBanner,
  EditorialGrid,
  FeaturedCategorySection,
  FourColumnNewsGrid,
  RelatedNewsSection,
  ThreeColumnNewsGrid,
  TrendingNewsList,
  TwoColumnNewsGrid,
} from "@/components/newspaper";

async function DesignSystemGate() {
  if (process.env.NODE_ENV === "production") {
    const session = await getCurrentSession();
    if (!session) {
      notFound();
    }
  }
  return null;
}

export default function DesignSystemPage() {
  const [heroArticle, ...secondaryArticles] = PREVIEW_ARTICLES;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Suspense fallback={null}>
        <DesignSystemGate />
      </Suspense>
      <header className="border-b border-rule-hairline bg-background">
        <EditorialContainer className="flex flex-wrap items-center justify-between gap-4 py-4">
          <BrandLogo variant="masthead" showTagline />

          <div className="flex flex-wrap items-center gap-3">
            <SearchBar className="hidden md:flex" />
            <LanguageSwitcher currentLanguage="ne" />
          </div>
        </EditorialContainer>

        <div className="border-t border-rule-hairline">
          <EditorialContainer>
            <PrimaryNav items={primaryNavigation} />
          </EditorialContainer>
        </div>
      </header>

      <BreakingNewsBanner items={PREVIEW_BREAKING} />

      <EditorialSection spacing="compact">
        <EditorialContainer className="space-y-4">
          <BreadcrumbNav
            items={[
              { label: "Home", href: "/" },
              { label: "Design System" },
            ]}
          />
          <AdSlot variant="leaderboard" />
        </EditorialContainer>
      </EditorialSection>

      <EditorialSection id="hero" spacing="compact">
        <EditorialContainer>
          <EditorialGrid
            main={
              <div className="space-y-6">
                <FeaturedHeroCard article={heroArticle} priority />
                <TwoColumnNewsGrid articles={secondaryArticles.slice(0, 2)} />
              </div>
            }
            sidebar={
              <div className="space-y-6">
                <TrendingNewsList articles={PREVIEW_ARTICLES} />
                <div>
                  <SectionHeader title="Latest Updates" accent="ink" className="mb-3" />
                  <CompactNewsList
                    articles={secondaryArticles.slice(0, 4)}
                    showCategory
                    showBullets
                  />
                </div>
                <AdSlot variant="sidebar" />
              </div>
            }
          />
        </EditorialContainer>
      </EditorialSection>

      <EditorialSection id="categories" surface="paper">
        <EditorialContainer className="space-y-10">
          <FeaturedCategorySection
            title="National & Politics"
            subtitle="राष्ट्रिय तथा राजनीतिक समाचार"
            categorySlug="national"
            articles={PREVIEW_ARTICLES}
            layout="lead-split"
          />

          <FeaturedCategorySection
            title="Business & Economy"
            subtitle="अर्थ, बजार र उद्योग"
            categorySlug="business"
            articles={PREVIEW_ARTICLES.slice(1)}
            layout="grid-plus-list"
            accent="navy"
          />
        </EditorialContainer>
      </EditorialSection>

      <EditorialSection id="grids">
        <EditorialContainer className="space-y-10">
          <div className="space-y-4">
            <SectionHeader title="Three Column News Grid" href="/category/national" />
            <ThreeColumnNewsGrid articles={PREVIEW_ARTICLES.slice(0, 3)} />
          </div>

          <div className="space-y-4">
            <SectionHeader title="Four Column News Grid" href="/category/technology" />
            <FourColumnNewsGrid
              articles={PREVIEW_ARTICLES.slice(0, 4)}
              showExcerpt={false}
            />
          </div>

          <div className="space-y-4">
            <SectionHeader title="Horizontal Feed & Opinion" accent="navy" />
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                {PREVIEW_ARTICLES.slice(0, 3).map((article) => (
                  <HorizontalNewsCard
                    key={article.id}
                    article={article}
                    showExcerpt
                  />
                ))}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
                <OpinionCard article={PREVIEW_ARTICLES[4]} />
                <AuthorCard author={PREVIEW_AUTHORS[0]} />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <SectionHeader title="Video Desk" href="/category/video" />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {PREVIEW_VIDEOS.map((video) => (
                <VideoNewsCard key={video.id} article={video} />
              ))}
            </div>
          </div>

          <RelatedNewsSection articles={PREVIEW_ARTICLES.slice(1, 4)} />
        </EditorialContainer>
      </EditorialSection>
    </div>
  );
}
