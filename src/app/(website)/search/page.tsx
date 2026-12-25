import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { searchPublicNews } from "@/features/search/services/search.service";
import { buildCanonicalUrl } from "@/lib/seo/metadata";
import { cn } from "@/lib/utils";
import { EditorialContainer, EditorialSection } from "@/components/layout";
import {
  BreadcrumbNav,
  PaginationBar,
  SearchBar,
  SearchMobileFilters,
} from "@/components/navigation";
import { HorizontalNewsCard } from "@/components/articles";
import { EmptyState } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Search News",
  description: "Search published news, topics, and journalism on Simapari.",
  alternates: {
    canonical: buildCanonicalUrl("/search"),
  },
};

function buildSearchUrl(params: {
  q?: string;
  category?: string;
  language?: string;
  sort?: string;
}) {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.category) sp.set("category", params.category);
  if (params.language) sp.set("language", params.language);
  if (params.sort && params.sort !== "latest") sp.set("sort", params.sort);
  const qs = sp.toString();
  return qs ? `/search?${qs}` : "/search";
}

async function SearchResultsContent({
  searchParams,
}: Pick<PageProps<"/search">, "searchParams">) {
  const resolved = await searchParams;
  const q = Array.isArray(resolved.q) ? resolved.q[0] : resolved.q;
  const category = Array.isArray(resolved.category)
    ? resolved.category[0]
    : resolved.category;
  const language = Array.isArray(resolved.language)
    ? resolved.language[0]
    : resolved.language;
  const sort = Array.isArray(resolved.sort) ? resolved.sort[0] : resolved.sort;
  const page = Array.isArray(resolved.page) ? resolved.page[0] : resolved.page;

  const data = await searchPublicNews({ q, category, language, sort, page });

  return (
    <main>
      <EditorialSection spacing="compact">
        <EditorialContainer className="space-y-6">
          <BreadcrumbNav
            items={[{ label: "Home", href: "/" }, { label: "Search" }]}
          />

          <header className="border-b-2 border-rule-strong pb-5">
            <h1 className="editorial-display text-foreground">
              Search Simapari
            </h1>
            <p className="editorial-deck mt-1">
              Explore published reporting across national, politics, business, technology, and opinion.
            </p>
            <div className="mt-4">
              <SearchBar defaultQuery={data.query} className="max-w-xl" />
            </div>

            <SearchMobileFilters
              query={data.query}
              selectedLanguage={data.selectedLanguage}
              selectedCategorySlug={data.selectedCategorySlug}
              selectedSort={data.selectedSort}
              categories={data.categories}
            />

            <div className="hidden md:block">
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { code: "", label: "All Languages" },
                    { code: "ne", label: "नेपाली" },
                    { code: "en", label: "English" },
                  ].map((lang) => {
                    const active = (data.selectedLanguage ?? "") === lang.code;
                    return (
                      <Link
                        key={lang.label}
                        href={buildSearchUrl({
                          q: data.query,
                          category: data.selectedCategorySlug,
                          language: lang.code || undefined,
                          sort: data.selectedSort,
                        })}
                        className={cn(
                          "rounded-sm border px-2.5 py-1 text-xs font-semibold transition-colors",
                          active
                            ? "border-foreground bg-foreground text-background"
                            : "border-rule-hairline bg-background text-ink-secondary hover:text-foreground"
                        )}
                      >
                        {lang.label}
                      </Link>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-ink-muted">Sort:</span>
                  {(["latest", "views"] as const).map((mode) => {
                    const active = data.selectedSort === mode;
                    return (
                      <Link
                        key={mode}
                        href={buildSearchUrl({
                          q: data.query,
                          category: data.selectedCategorySlug,
                          language: data.selectedLanguage,
                          sort: mode,
                        })}
                        className={cn(
                          "rounded-sm border px-2.5 py-1 font-semibold transition-colors",
                          active
                            ? "border-brand-crimson bg-brand-crimson text-white"
                            : "border-rule-hairline bg-background text-ink-secondary hover:text-foreground"
                        )}
                      >
                        {mode === "latest" ? "Latest" : "Most Viewed"}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {data.categories.length > 0 ? (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Link
                    href={buildSearchUrl({
                      q: data.query,
                      language: data.selectedLanguage,
                      sort: data.selectedSort,
                    })}
                    className={cn(
                      "rounded-sm border px-2.5 py-1 text-xs font-semibold transition-colors",
                      !data.selectedCategorySlug
                        ? "border-brand-crimson bg-brand-crimson text-white"
                        : "border-rule-hairline bg-surface-paper text-ink-secondary hover:text-foreground"
                    )}
                  >
                    All Sections
                  </Link>
                  {data.categories.map((cat) => {
                    const active = data.selectedCategorySlug === cat.slug;
                    return (
                      <Link
                        key={cat.id}
                        href={buildSearchUrl({
                          q: data.query,
                          category: cat.slug,
                          language: data.selectedLanguage,
                          sort: data.selectedSort,
                        })}
                        className={cn(
                          "rounded-sm border px-2.5 py-1 text-xs font-semibold transition-colors",
                          active
                            ? "border-brand-crimson bg-brand-crimson text-white"
                            : "border-rule-hairline bg-surface-paper text-ink-secondary hover:text-foreground"
                        )}
                      >
                        {cat.name}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </header>

          <p className="text-xs font-medium text-ink-muted tabular-nums">
            Showing {data.results.items.length} of{" "}
            {data.results.pagination.total} published results
            {data.query ? ` for "${data.query}"` : ""}
          </p>

          {data.results.items.length === 0 ? (
            <EmptyState
              title="No matching articles found"
              description="Try adjusting your search keywords, language, or news category."
            />
          ) : (
            <div className="space-y-6">
              <div>
                {data.results.items.map((article) => (
                  <HorizontalNewsCard
                    key={article.id}
                    article={article}
                    showExcerpt
                  />
                ))}
              </div>

              <PaginationBar
                pagination={data.results.pagination}
                basePath="/search"
                extraParams={{
                  q: data.query || undefined,
                  category: data.selectedCategorySlug || undefined,
                  language: data.selectedLanguage || undefined,
                  sort: data.selectedSort !== "latest" ? data.selectedSort : undefined,
                }}
              />
            </div>
          )}
        </EditorialContainer>
      </EditorialSection>
    </main>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Suspense
      fallback={
        <EditorialContainer className="space-y-6 py-10">
          <Skeleton className="h-12 w-72" />
          <Skeleton className="h-64 w-full" />
        </EditorialContainer>
      }
    >
      <SearchResultsContent searchParams={searchParams} />
    </Suspense>
  );
}
