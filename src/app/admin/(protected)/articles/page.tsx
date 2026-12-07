import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { hasPermission } from "@/config/permissions";
import { requireSession } from "@/server/auth/guards";
import { listAdminArticles } from "@/features/articles/services/admin-article.service";
import { listAllCategories } from "@/features/categories/services/admin-category.service";
import { ArticlesTableClient } from "@/components/admin/articles-table-client";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";
import { buttonVariants } from "@/components/ui/button";

async function AdminArticlesContent({
  searchParams,
}: Pick<PageProps<"/admin/articles">, "searchParams">) {
  const session = await requireSession();
  const resolved = await searchParams;
  const q = Array.isArray(resolved.q) ? resolved.q[0] : resolved.q ?? "";
  const status = Array.isArray(resolved.status)
    ? resolved.status[0]
    : resolved.status ?? "all";
  const category = Array.isArray(resolved.category)
    ? resolved.category[0]
    : resolved.category ?? "";
  const rawPage = Array.isArray(resolved.page) ? resolved.page[0] : resolved.page;
  const page = Number(rawPage) || 1;

  const [articlesData, categories] = await Promise.all([
    listAdminArticles({ q, status, category, page, limit: 15 }),
    listAllCategories(),
  ]);

  return (
    <ArticlesTableClient
      articles={articlesData.items}
      pagination={articlesData.pagination}
      categories={categories}
      currentStatus={status}
      currentCategory={category}
      currentQuery={q}
      canDelete={hasPermission(session.role, "articles:archive")}
    />
  );
}

export default function AdminArticlesPage({
  searchParams,
}: PageProps<"/admin/articles">) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Article Management
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Manage drafts, review queue, scheduled stories, and published editions.
          </p>
        </div>

        <Link href="/admin/articles/create" className={buttonVariants()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Article
        </Link>
      </div>

      <Suspense fallback={<AdminPageSkeleton />}>
        <AdminArticlesContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
