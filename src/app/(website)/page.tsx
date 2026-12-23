import type { ReactNode } from "react";
import { Suspense } from "react";
import { getHomepagePayload } from "@/features/articles/services/public-article.service";
import { getPreferredLanguage } from "@/lib/i18n/server-language";
import { getEditorialDictionary } from "@/lib/i18n/dictionary";
import {
  AdSlot,
  EditorialContainer,
  EditorialSection,
  SectionHeader,
} from "@/components/layout";
import {
  CompactNewsList,
  FeaturedHeroCard,
  OpinionCard,
  VideoNewsCard,
} from "@/components/articles";
import {
  BreakingHeadlineSpotlight,
  BreakingNewsBanner,
  EditorialGrid,
  FeaturedCategorySection,
  FourColumnNewsGrid,
  ThreeColumnNewsGrid,
  TrendingNewsList,
  TwoColumnNewsGrid,
} from "@/components/newspaper";
import { EmptyState } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";

function adaptiveCardGridClass(count: number): string {
  if (count <= 1) return "grid-cols-1";
  if (count === 2) return "grid-cols-1 md:grid-cols-2";
  if (count === 3) return "grid-cols-1 md:grid-cols-3";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";
}

function HomepageSkeleton() {
  return (
    <EditorialContainer className="space-y-8 py-8">
      <Skeleton className="h-10 w-full" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Skeleton className="aspect-video w-full" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-full" />
        </div>
        <div className="space-y-4 lg:col-span-4">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    </EditorialContainer>
  );
}

async function HomepageContent() {
  const language = await getPreferredLanguage();
  const dict = getEditorialDictionary(language);
  const { sections, ads, breakingTickerEnabled, contactEmail } =
    await getHomepagePayload();
  const hasHeroBand =
    Boolean(sections.heroFeatured) ||
    sections.heroSecondary.length > 0 ||
    sections.latestNews.length > 0 ||
    sections.trendingNews.length > 0;
  const hasAnyNews =
    sections.breakingSpotlights.length > 0 ||
    Boolean(sections.heroFeatured) ||
    sections.latestNews.length > 0 ||
    sections.nationalNews.length > 0 ||
    sections.politicsNews.length > 0 ||
    sections.internationalNews.length > 0 ||
    sections.businessNews.length > 0 ||
    sections.technologyNews.length > 0 ||
    sections.sportsNews.length > 0 ||
    sections.entertainmentNews.length > 0 ||
    sections.opinionNews.length > 0 ||
    sections.videoNews.length > 0;

  const editorialBands: Array<{ key: string; content: ReactNode }> = [];

  if (sections.nationalNews.length > 0 || sections.politicsNews.length > 0) {
    editorialBands.push({
      key: "national-politics",
      content: (
        <EditorialContainer className="space-y-10">
          <FeaturedCategorySection
            title={dict.national}
            subtitle={language === "ne" ? "National" : "राष्ट्रिय समाचार"}
            categorySlug="national"
            articles={sections.nationalNews}
            layout="lead-split"
            actionLabel={dict.viewAll}
            readMoreLabel={dict.readStory}
          />
          <FeaturedCategorySection
            title={dict.politics}
            subtitle={language === "ne" ? "Politics" : "राजनीति"}
            categorySlug="politics"
            articles={sections.politicsNews}
            layout="grid-plus-list"
            accent="navy"
            actionLabel={dict.viewAll}
            readMoreLabel={dict.readStory}
          />
        </EditorialContainer>
      ),
    });
  }

  if (sections.internationalNews.length > 0 || sections.businessNews.length > 0) {
    editorialBands.push({
      key: "international-business",
      content: (
        <EditorialContainer className="space-y-10">
          <FeaturedCategorySection
            title={dict.international}
            subtitle={language === "ne" ? "International" : "अन्तर्राष्ट्रिय"}
            categorySlug="international"
            articles={sections.internationalNews}
            layout="lead-split"
            actionLabel={dict.viewAll}
            readMoreLabel={dict.readStory}
          />
          <FeaturedCategorySection
            title={dict.businessEconomy}
            subtitle={language === "ne" ? "Business & Economy" : "अर्थ तथा वाणिज्य"}
            categorySlug="business"
            articles={sections.businessNews}
            layout="grid-plus-list"
            accent="navy"
            actionLabel={dict.viewAll}
            readMoreLabel={dict.readStory}
          />
        </EditorialContainer>
      ),
    });
  }

  if (sections.technologyNews.length > 0) {
    editorialBands.push({
      key: "technology",
      content: (
        <EditorialContainer className="space-y-5">
          <SectionHeader
            title={dict.technology}
            subtitle={language === "ne" ? "Technology" : "सूचना प्रविधि"}
            href="/category/technology"
            actionLabel={dict.viewAll}
          />
          <ThreeColumnNewsGrid articles={sections.technologyNews} />
        </EditorialContainer>
      ),
    });
  }

  if (sections.sportsNews.length > 0) {
    editorialBands.push({
      key: "sports",
      content: (
        <EditorialContainer className="space-y-5">
          <SectionHeader
            title={dict.sports}
            subtitle={language === "ne" ? "Sports" : "खेलकुद"}
            href="/category/sports"
            actionLabel={dict.viewAll}
          />
          <FourColumnNewsGrid
            articles={sections.sportsNews}
            showExcerpt={sections.sportsNews.length <= 2}
          />
        </EditorialContainer>
      ),
    });
  }

  if (sections.entertainmentNews.length > 0) {
    editorialBands.push({
      key: "entertainment",
      content: (
        <EditorialContainer>
          <FeaturedCategorySection
            title={dict.entertainment}
            subtitle={language === "ne" ? "Entertainment" : "मनोरञ्जन"}
            categorySlug="entertainment"
            articles={sections.entertainmentNews}
            layout="lead-split"
            actionLabel={dict.viewAll}
            readMoreLabel={dict.readStory}
          />
        </EditorialContainer>
      ),
    });
  }

  if (sections.opinionNews.length > 0) {
    editorialBands.push({
      key: "opinion",
      content: (
        <EditorialContainer className="space-y-5">
          <SectionHeader
            title={dict.opinionEditorial}
            subtitle={language === "ne" ? "Opinion & Editorial" : "विचार / सम्पादकीय"}
            href="/category/opinion"
            actionLabel={dict.viewAll}
            accent="navy"
          />
          <div className={`grid gap-6 ${adaptiveCardGridClass(sections.opinionNews.length)}`}>
            {sections.opinionNews.map((article) => (
              <OpinionCard key={article.id} article={article} />
            ))}
          </div>
        </EditorialContainer>
      ),
    });
  }

  if (sections.videoNews.length > 0) {
    editorialBands.push({
      key: "video",
      content: (
        <EditorialContainer className="space-y-5">
          <SectionHeader
            title={dict.videoNews}
            subtitle={language === "ne" ? "Video News" : "भिडियो समाचार"}
            href="/search?q=video"
            actionLabel={dict.viewAll}
          />
          {sections.videoNews.length === 1 ? (
            <VideoNewsCard article={sections.videoNews[0]} layout="spotlight" />
          ) : (
            <div className={`grid gap-6 ${adaptiveCardGridClass(sections.videoNews.length)}`}>
              {sections.videoNews.map((video) => (
                <VideoNewsCard key={video.id} article={video} />
              ))}
            </div>
          )}
        </EditorialContainer>
      ),
    });
  }

  return (
    <main>
      {breakingTickerEnabled ? (
        <BreakingNewsBanner items={sections.breakingNews} label={dict.breaking} />
      ) : null}

      {sections.breakingSpotlights.length > 0 ? (
        <BreakingHeadlineSpotlight
          articles={sections.breakingSpotlights}
          breakingLabel={dict.breaking}
          readMoreLabel={dict.readStory}
        />
      ) : null}

      <EditorialSection spacing="compact">
        <EditorialContainer>
          <AdSlot
            variant="leaderboard"
            ad={ads.header_leaderboard}
            contactEmail={contactEmail}
          />
        </EditorialContainer>
      </EditorialSection>

      {!hasAnyNews ? (
        <EditorialSection>
          <EditorialContainer>
            <EmptyState
              title="Simapari Newsroom Edition Coming Soon"
              description="No published articles are available in the database yet. Publish articles or seed sample stories to populate the front page."
            />
          </EditorialContainer>
        </EditorialSection>
      ) : (
        <>
          {hasHeroBand ? (
            <EditorialSection spacing="compact">
              <EditorialContainer>
                <EditorialGrid
                  main={
                    <div className="space-y-8">
                      {sections.heroFeatured ? (
                        <FeaturedHeroCard article={sections.heroFeatured} priority />
                      ) : null}

                      {sections.heroSecondary.length > 0 ? (
                        <TwoColumnNewsGrid articles={sections.heroSecondary} />
                      ) : null}

                      {sections.latestNews.length > 0 ? (
                        <div className="space-y-4 border-t-2 border-rule-strong pt-4">
                          <SectionHeader
                            title={dict.latestNews}
                            subtitle={language === "ne" ? "Latest News" : "ताजा समाचार"}
                            href="/search"
                            actionLabel={dict.allUpdates}
                          />
                          <ThreeColumnNewsGrid
                            articles={sections.latestNews.slice(0, 6)}
                            showExcerpt={false}
                          />
                        </div>
                      ) : null}
                    </div>
                  }
                  sidebar={
                    <div className="space-y-6">
                      <TrendingNewsList
                        articles={sections.trendingNews}
                        title={dict.trendingStories}
                      />
                      <AdSlot
                        variant="sidebar"
                        ad={ads.sidebar}
                        contactEmail={contactEmail}
                      />
                      {sections.latestNews.length > 0 ? (
                        <div>
                          <SectionHeader
                            title={dict.newsWire}
                            accent="ink"
                            className="mb-3"
                          />
                          <CompactNewsList
                            articles={sections.latestNews.slice(0, 5)}
                            showCategory
                            showBullets
                          />
                        </div>
                      ) : null}
                    </div>
                  }
                />
              </EditorialContainer>
            </EditorialSection>
          ) : null}

          {editorialBands.map((band, index) => (
            <div key={band.key}>
              <EditorialSection surface={index % 2 === 0 ? "paper" : "default"}>
                {band.content}
              </EditorialSection>

              {index === 0 ? (
                <EditorialSection spacing="compact">
                  <EditorialContainer>
                    <AdSlot
                      variant="inline"
                      ad={ads.inline}
                      contactEmail={contactEmail}
                    />
                  </EditorialContainer>
                </EditorialSection>
              ) : null}
            </div>
          ))}
        </>
      )}
    </main>
  );
}

export default function WebsiteHomePage() {
  return (
    <Suspense fallback={<HomepageSkeleton />}>
      <HomepageContent />
    </Suspense>
  );
}
