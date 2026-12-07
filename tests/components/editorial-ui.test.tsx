import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { AdSlot } from "@/components/layout/ad-slot";
import { BreakingNewsBanner } from "@/components/newspaper/breaking-news-banner";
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
});
