import { Suspense } from "react";
import Link from "next/link";
import { requireSession } from "@/server/auth/guards";
import { getAdminArticleById } from "@/features/articles/services/admin-article.service";
import {
  listAllCategories,
  listAllTags,
} from "@/features/categories/services/admin-category.service";
import { listAllAuthors } from "@/features/authors/services/admin-author.service";
import { ArticleEditorForm } from "@/components/admin/article-editor-form";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";

async function EditArticleContent({
  params,
}: Pick<PageProps<"/admin/articles/[id]/edit">, "params">) {
  const session = await requireSession();
  const { id } = await params;

  const [article, categories, tags, authors] = await Promise.all([
    getAdminArticleById(id),
    listAllCategories(),
    listAllTags(),
    listAllAuthors(),
  ]);

  return (
    <>
      <p className="text-sm text-ink-secondary">/{article.slug}</p>
      <ArticleEditorForm
        mode="edit"
        userRole={session.role}
        categories={categories}
        tags={tags}
        authors={authors}
        initialArticle={article}
      />
    </>
  );
}

export default function EditArticlePage({
  params,
}: PageProps<"/admin/articles/[id]/edit">) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Edit Article
        </h1>
        <Link
          href="/admin/articles"
          className="text-sm font-medium text-ink-secondary hover:text-foreground"
        >
          Back to Articles
        </Link>
      </div>

      <Suspense fallback={<AdminPageSkeleton />}>
        <EditArticleContent params={params} />
      </Suspense>
    </div>
  );
}
