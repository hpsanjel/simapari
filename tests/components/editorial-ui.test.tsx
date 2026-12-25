import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { ArticleComments } from "@/components/articles/article-comments";
import { AdSlot } from "@/components/layout/ad-slot";
import { BreakingHeadlineSpotlight } from "@/components/newspaper/breaking-headline-spotlight";
import { BreakingNewsBanner } from "@/components/newspaper/breaking-news-banner";
import { FeaturedCategorySection } from "@/components/newspaper/featured-category-section";
import { FourColumnNewsGrid, ThreeColumnNewsGrid } from "@/components/newspaper/news-grids";
import { TrendingNewsList } from "@/components/newspaper/trending-news-list";
import { PREVIEW_ARTICLES, PREVIEW_BREAKING } from "@/constants/design-system-preview";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
  usePathname: () => "/",
}));

describe("Editorial UI components", () => {
  it("renders breaking news items and hides when empty", () => {
    const { container, rerender } = render(<BreakingNewsBanner items={[]} />);
    expect(container.firstChild).toBeNull();

    rerender(<BreakingNewsBanner items={PREVIEW_BREAKING} label="Breaking" />);
    expect(screen.getByText("Breaking")).toBeInTheDocument();
    const links = screen.getAllByRole("link", {
      name: PREVIEW_BREAKING[0].title,
    });
    expect(links.length).toBeGreaterThanOrEqual(1);
    expect(links[0]).toHaveAttribute("href", PREVIEW_BREAKING[0].href);
  });

  it("renders BreakingHeadlineSpotlight for image-less breaking stories and hides when empty", () => {
    const { container, rerender } = render(
      <BreakingHeadlineSpotlight articles={[]} />
    );
    expect(container.firstChild).toBeNull();

    const breakingArticles = PREVIEW_ARTICLES.slice(0, 3).map((article) => ({
      ...article,
      featuredImage: undefined,
      isBreaking: true,
    }));

    rerender(
      <BreakingHeadlineSpotlight
        articles={breakingArticles}
        breakingLabel="Breaking"
        readMoreLabel="Read story"
      />
    );

    const scope = within(container);
    expect(scope.getByText("Breaking")).toBeInTheDocument();
    expect(
      scope.getByRole("link", { name: breakingArticles[0].title })
    ).toHaveAttribute("href", `/news/${breakingArticles[0].slug}`);
    expect(scope.getByRole("link", { name: /Read story/i })).toHaveAttribute(
      "href",
      `/news/${breakingArticles[0].slug}`
    );
    expect(
      scope.getByRole("link", { name: breakingArticles[1].title })
    ).toBeInTheDocument();
    expect(
      scope.getByRole("link", { name: breakingArticles[2].title })
    ).toBeInTheDocument();
  });

  it("renders ranked trending stories up to maxItems", () => {
    render(
      <TrendingNewsList
        articles={PREVIEW_ARTICLES}
        title="Trending Stories"
        maxItems={3}
      />
    );
    expect(screen.getByText("Trending Stories")).toBeInTheDocument();
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByText("03")).toBeInTheDocument();
    expect(screen.queryByText("04")).toBeNull();
  });

  it("renders attractive Advertise With Us promo card when ad slot is vacant", () => {
    const { container } = render(
      <AdSlot variant="leaderboard" contactEmail="ads@simapari.com" />
    );
    const scope = within(container);
    expect(scope.getByText(/Advertise With Simapari/i)).toBeInTheDocument();
    const link = scope.getByRole("link");
    expect(link).toHaveAttribute(
      "href",
      expect.stringContaining("mailto:ads@simapari.com")
    );
  });

  it("renders desktop and mobile ad creatives when provided", () => {
    const { container } = render(
      <AdSlot
        variant="leaderboard"
        ad={{
          id: "ad-1",
          title: "Himalayan Bank",
          imageUrl: "/uploads/desktop-banner.png",
          mobileImageUrl: "/uploads/mobile-banner.png",
          targetUrl: "https://example.com/promo",
          altText: "Himalayan Bank Banner",
        }}
      />
    );
    const scope = within(container);
    const images = scope.getAllByAltText("Himalayan Bank Banner");
    expect(images).toHaveLength(2);
    const link = scope.getByRole("link");
    expect(link).toHaveAttribute("href", "https://example.com/promo");
    expect(link).toHaveAttribute("rel", "noopener noreferrer sponsored");
  });

  it("hides FeaturedCategorySection when empty unless hideWhenEmpty is false", () => {
    const { container, rerender } = render(
      <FeaturedCategorySection
        title="National"
        categorySlug="national"
        articles={[]}
      />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <FeaturedCategorySection
        title="National"
        categorySlug="national"
        articles={[]}
        hideWhenEmpty={false}
      />
    );
    expect(screen.getByText(/No National stories published yet/i)).toBeInTheDocument();
  });

  it("switches FeaturedCategorySection layout dynamically for 1, 2, 3, and 4+ articles", () => {
    const manyArticles = [
      ...PREVIEW_ARTICLES,
      { ...PREVIEW_ARTICLES[0], id: "extra-1", slug: "extra-1", title: "Extra Story One" },
      { ...PREVIEW_ARTICLES[1], id: "extra-2", slug: "extra-2", title: "Extra Story Two" },
      { ...PREVIEW_ARTICLES[2], id: "extra-3", slug: "extra-3", title: "Extra Story Three" },
    ].slice(0, 7);

    const { container, rerender } = render(
      <FeaturedCategorySection
        title="National"
        categorySlug="national"
        articles={manyArticles.slice(0, 1)}
        actionLabel="सबै हेर्नुहोस्"
        readMoreLabel="पुरा पढ्नुहोस्"
      />
    );
    expect(container.querySelector('[data-layout="spotlight"]')).toBeInTheDocument();
    expect(screen.getByText("सबै हेर्नुहोस्")).toBeInTheDocument();
    expect(screen.getByText("पुरा पढ्नुहोस्")).toBeInTheDocument();

    rerender(
      <FeaturedCategorySection
        title="National"
        categorySlug="national"
        articles={manyArticles.slice(0, 2)}
      />
    );
    expect(container.querySelector('[data-layout="two-column"]')).toBeInTheDocument();

    rerender(
      <FeaturedCategorySection
        title="National"
        categorySlug="national"
        articles={manyArticles.slice(0, 3)}
      />
    );
    expect(container.querySelector('[data-layout="three-column"]')).toBeInTheDocument();

    rerender(
      <FeaturedCategorySection
        title="National"
        categorySlug="national"
        articles={manyArticles}
        layout="lead-split"
      />
    );
    expect(container.querySelector('[data-layout="lead-split"]')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-layout="lead-split"] article')).toHaveLength(6);
    expect(screen.getByText(manyArticles[5].title)).toBeInTheDocument();
    expect(screen.queryByText(manyArticles[6].title)).not.toBeInTheDocument();

    rerender(
      <FeaturedCategorySection
        title="Politics"
        categorySlug="politics"
        articles={manyArticles.slice(0, 5)}
        layout="grid-plus-list"
      />
    );
    expect(container.querySelector('[data-layout="grid-plus-list"]')).toBeInTheDocument();
  });

  it("adapts NewsGrid column count to available articles", () => {
    const { container, rerender } = render(
      <ThreeColumnNewsGrid articles={PREVIEW_ARTICLES.slice(0, 1)} />
    );
    expect(container.querySelector('[data-columns="1"]')).toBeInTheDocument();

    rerender(<FourColumnNewsGrid articles={PREVIEW_ARTICLES.slice(0, 2)} />);
    expect(container.querySelector('[data-columns="2"]')).toBeInTheDocument();

    rerender(<FourColumnNewsGrid articles={PREVIEW_ARTICLES.slice(0, 3)} />);
    expect(container.querySelector('[data-columns="3"]')).toBeInTheDocument();
  });

  it("renders editorial admin replies beneath approved comments", () => {
    render(
      <ArticleComments
        articleId="article-1"
        initialComments={[
          {
            id: "comment-1",
            authorName: "Sita Sharma",
            body: "Helpful coverage of this update.",
            createdAt: "2026-12-25T10:00:00.000Z",
            adminReply: {
              authorName: "Simapari Editor",
              body: "Thank you for your feedback, Sita.",
              repliedAt: "2026-12-25T11:30:00.000Z",
            },
          },
        ]}
      />
    );

    expect(screen.getByText("Sita Sharma")).toBeInTheDocument();
    expect(screen.getByText("Helpful coverage of this update.")).toBeInTheDocument();
    expect(screen.getByText("Simapari Editor")).toBeInTheDocument();
    expect(screen.getByText("Editorial")).toBeInTheDocument();
    expect(
      screen.getByText("Thank you for your feedback, Sita.")
    ).toBeInTheDocument();
  });
});
