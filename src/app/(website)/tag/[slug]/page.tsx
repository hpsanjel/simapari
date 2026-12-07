import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTagPageData } from "@/features/articles/services/public-article.service";
import { buildCanonicalUrl } from "@/lib/seo/metadata";
import { EditorialContainer, EditorialSection } from "@/components/layout";
import { BreadcrumbNav, PaginationBar } from "@/components/navigation";
import { ThreeColumnNewsGrid } from "@/components/newspaper";
import { EmptyState } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";

export async function generateMetadata({
  params,
}: PageProps<"/tag/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getTagPageData(slug, 1, 1);

  if (!data) {
    return { title: "Topic Not Found" };
  }

  return {
    title: `#${data.tag.name}`,
    description:
      data.tag.description ||
      `Stories tagged with ${data.tag.name} on Simapari.`,
    alternates: {
      canonical: buildCanonicalUrl(`/tag/${data.tag.slug}`),
    },
  };
}

async function TagContent({
  params,
  searchParams,
}: Pick<PageProps<"/tag/[slug]">, "params" | "searchParams">) {
  const [{ slug }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  const rawPage = Array.isArray(resolvedSearchParams.page)
    ? resolvedSearchParams.page[0]
    : resolvedSearchParams.page;
  const page = Number(rawPage) || 1;

  const data = await getTagPageData(slug, page, 12);
  if (!data) {
    notFound();
  }

  const { tag, articles } = data;

  return (
    <main>
      <EditorialSection spacing="compact">
        <EditorialContainer className="space-y-8">
          <BreadcrumbNav
            items={[
              { label: "Home", href: "/" },
              { label: "Topic" },
              { label: `#${tag.name}` },
            ]}
          />

          <header className="border-b-2 border-rule-strong pb-4">
            <p className="editorial-kicker">Topic Archive</p>
            <h1 className="editorial-display mt-1 text-foreground">
              #{tag.name}
            </h1>
            {tag.description ? (
              <p className="editorial-deck mt-2 max-w-2xl">{tag.description}</p>
            ) : null}
          </header>

          {articles.items.length === 0 ? (
            <EmptyState
              title={`No published stories under #${tag.name}`}
              description="Stories tagged with this topic will appear here once published."
            />
          ) : (
            <div className="space-y-6">
              <ThreeColumnNewsGrid articles={articles.items} />
              <PaginationBar
                pagination={articles.pagination}
                basePath={`/tag/${tag.slug}`}
              />
            </div>
          )}
        </EditorialContainer>
      </EditorialSection>
    </main>
  );
}

export default function TagPage({
  params,
  searchParams,
}: PageProps<"/tag/[slug]">) {
  return (
    <Suspense
      fallback={
        <EditorialContainer className="space-y-6 py-10">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-64 w-full" />
        </EditorialContainer>
      }
    >
      <TagContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
