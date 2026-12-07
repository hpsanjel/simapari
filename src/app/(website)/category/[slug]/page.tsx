import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryPageData } from "@/features/articles/services/public-article.service";
import { buildCanonicalUrl } from "@/lib/seo/metadata";
import { AdSlot, EditorialContainer, EditorialSection } from "@/components/layout";
import { BreadcrumbNav, PaginationBar } from "@/components/navigation";
import { HorizontalNewsCard, VerticalNewsCard } from "@/components/articles";
import { EditorialGrid, TrendingNewsList } from "@/components/newspaper";
import { EmptyState } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";

export async function generateMetadata({
  params,
}: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCategoryPageData(slug, 1, 1);

  if (!data) {
    return { title: "Category Not Found" };
  }

  const { category } = data;
  const title = category.seoTitle || category.name;
  const description =
    category.seoDescription ||
    category.description ||
    `Latest ${category.name} news, analysis, and updates on Simapari.`;

  return {
    title,
    description,
    alternates: {
      canonical: buildCanonicalUrl(`/category/${category.slug}`),
    },
    openGraph: {
      title,
      description,
      url: buildCanonicalUrl(`/category/${category.slug}`),
      type: "website",
    },
  };
}

async function CategoryContent({
  params,
  searchParams,
}: Pick<PageProps<"/category/[slug]">, "params" | "searchParams">) {
  const [{ slug }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  const rawPage = Array.isArray(resolvedSearchParams.page)
    ? resolvedSearchParams.page[0]
    : resolvedSearchParams.page;
  const page = Number(rawPage) || 1;

  const data = await getCategoryPageData(slug, page, 12);
  if (!data) {
    notFound();
  }

  const { category, articles, trendingArticles, ads, contactEmail } = data;
  const [leadArticle, ...restArticles] = articles.items;

  return (
    <main>
      <EditorialSection spacing="compact">
        <EditorialContainer>
          <BreadcrumbNav
            items={[
              { label: "Home", href: "/" },
              { label: category.name },
            ]}
          />

          <header className="mt-4 border-b-2 border-rule-strong pb-4">
            <h1 className="editorial-display text-foreground">
              {category.name}
            </h1>
            {category.nameNe ? (
              <p className="mt-1 font-heading text-lg text-brand-crimson">
                {category.nameNe}
              </p>
            ) : null}
            {category.description ? (
              <p className="editorial-deck mt-2 max-w-2xl">
                {category.description}
              </p>
            ) : null}
          </header>

          <div className="mt-6">
            <AdSlot
              variant="leaderboard"
              ad={ads.header_leaderboard}
              contactEmail={contactEmail}
            />
          </div>

          <div className="mt-8">
            <EditorialGrid
              main={
                articles.items.length === 0 ? (
                  <EmptyState
                    title={`No published stories in ${category.name} yet`}
                    description="Check back soon for new reporting in this section."
                  />
                ) : (
                  <div className="space-y-6">
                    {page === 1 && leadArticle ? (
                      <VerticalNewsCard
                        article={leadArticle}
                        aspect="hero"
                        showCategory={false}
                        className="border-b border-rule-hairline pb-6"
                      />
                    ) : null}

                    <div>
                      {(page === 1 ? restArticles : articles.items).map(
                        (article) => (
                          <HorizontalNewsCard
                            key={article.id}
                            article={article}
                            showExcerpt
                            showCategory={false}
                          />
                        )
                      )}
                    </div>

                    <PaginationBar
                      pagination={articles.pagination}
                      basePath={`/category/${category.slug}`}
                    />
                  </div>
                )
              }
              sidebar={
                <div className="space-y-6">
                  <TrendingNewsList articles={trendingArticles} />
                  <AdSlot
                    variant="sidebar"
                    ad={ads.sidebar}
                    contactEmail={contactEmail}
                  />
                </div>
              }
            />
          </div>
        </EditorialContainer>
      </EditorialSection>
    </main>
  );
}

export default function CategoryPage({
  params,
  searchParams,
}: PageProps<"/category/[slug]">) {
  return (
    <Suspense
      fallback={
        <EditorialContainer className="space-y-6 py-10">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-72 w-full" />
        </EditorialContainer>
      }
    >
      <CategoryContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
