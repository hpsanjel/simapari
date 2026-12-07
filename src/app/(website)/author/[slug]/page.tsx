import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAuthorPageData } from "@/features/articles/services/public-article.service";
import { buildCanonicalUrl } from "@/lib/seo/metadata";
import { EditorialContainer, EditorialSection } from "@/components/layout";
import { BreadcrumbNav, PaginationBar } from "@/components/navigation";
import { AuthorCard } from "@/components/articles";
import { ThreeColumnNewsGrid } from "@/components/newspaper";
import { EmptyState } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";

export async function generateMetadata({
  params,
}: PageProps<"/author/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getAuthorPageData(slug, 1, 1);

  if (!data) {
    return { title: "Author Not Found" };
  }

  const { author } = data;
  return {
    title: author.name,
    description:
      author.bio || `Articles and reporting by ${author.name} on Simapari.`,
    alternates: {
      canonical: buildCanonicalUrl(`/author/${author.slug}`),
    },
    openGraph: {
      title: `${author.name} | Simapari`,
      description:
        author.bio || `Articles and reporting by ${author.name} on Simapari.`,
      type: "profile",
      url: buildCanonicalUrl(`/author/${author.slug}`),
    },
  };
}

async function AuthorContent({
  params,
  searchParams,
}: Pick<PageProps<"/author/[slug]">, "params" | "searchParams">) {
  const [{ slug }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  const rawPage = Array.isArray(resolvedSearchParams.page)
    ? resolvedSearchParams.page[0]
    : resolvedSearchParams.page;
  const page = Number(rawPage) || 1;

  const data = await getAuthorPageData(slug, page, 12);
  if (!data) {
    notFound();
  }

  const { author, articles } = data;

  return (
    <main>
      <EditorialSection spacing="compact">
        <EditorialContainer className="space-y-8">
          <BreadcrumbNav
            items={[
              { label: "Home", href: "/" },
              { label: "Authors" },
              { label: author.name },
            ]}
          />

          <AuthorCard author={author} />

          <section aria-label={`Stories by ${author.name}`} className="space-y-6">
            <h2 className="border-b-2 border-rule-strong pb-2 font-heading text-xl font-bold text-foreground">
              Published Stories
            </h2>

            {articles.items.length === 0 ? (
              <EmptyState
                title="No published articles yet"
                description={`Stories authored by ${author.name} will appear here once published.`}
              />
            ) : (
              <>
                <ThreeColumnNewsGrid
                  articles={articles.items}
                  showAuthor={false}
                />
                <PaginationBar
                  pagination={articles.pagination}
                  basePath={`/author/${author.slug}`}
                />
              </>
            )}
          </section>
        </EditorialContainer>
      </EditorialSection>
    </main>
  );
}

export default function AuthorPage({
  params,
  searchParams,
}: PageProps<"/author/[slug]">) {
  return (
    <Suspense
      fallback={
        <EditorialContainer className="space-y-6 py-10">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-64 w-full" />
        </EditorialContainer>
      }
    >
      <AuthorContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
