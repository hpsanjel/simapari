import { Suspense } from "react";
import { requireSession } from "@/server/auth/guards";
import {
  listAllCategories,
  listAllTags,
} from "@/features/categories/services/admin-category.service";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";

async function AdminCategoriesContent() {
  await requireSession("categories:manage");
  const [categories, tags] = await Promise.all([
    listAllCategories(),
    listAllTags(),
  ]);

  return <CategoriesManager categories={categories} tags={tags} />;
}

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Categories, Subcategories &amp; Tags
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Organize newspaper sections, hierarchical subcategories, and editorial topics.
        </p>
      </div>
      <Suspense fallback={<AdminPageSkeleton />}>
        <AdminCategoriesContent />
      </Suspense>
    </div>
  );
}
