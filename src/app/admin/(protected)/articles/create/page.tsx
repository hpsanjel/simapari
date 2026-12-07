import { Suspense } from "react";
import Link from "next/link";
import { requireSession } from "@/server/auth/guards";
import {
  listAllCategories,
  listAllTags,
} from "@/features/categories/services/admin-category.service";
import { listAllAuthors } from "@/features/authors/services/admin-author.service";
import { ArticleEditorForm } from "@/components/admin/article-editor-form";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";

async function CreateArticleContent() {
  const session = await requireSession("articles:create");
  const [categories, tags, authors] = await Promise.all([
    listAllCategories(),
    listAllTags(),
    listAllAuthors(),
  ]);

  return (
    <ArticleEditorForm
      mode="create"
      userRole={session.role}
      categories={categories}
      tags={tags}
      authors={authors}
    />
  );
}

export default function CreateArticlePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Create New Article
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Draft and format a bilingual story before submitting for editorial review.
          </p>
        </div>
        <Link
          href="/admin/articles"
          className="text-sm font-medium text-ink-secondary hover:text-foreground"
        >
          Back to Articles
        </Link>
      </div>

      <Suspense fallback={<AdminPageSkeleton />}>
        <CreateArticleContent />
      </Suspense>
    </div>
  );
}
