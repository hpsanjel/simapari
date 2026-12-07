import { Suspense } from "react";
import { requireSession } from "@/server/auth/guards";
import { listAllAuthors } from "@/features/authors/services/admin-author.service";
import { AuthorsManager } from "@/components/admin/authors-manager";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";

async function AdminAuthorsContent() {
  await requireSession("authors:manage");
  const authors = await listAllAuthors();

  return <AuthorsManager authors={authors} />;
}

export default function AdminAuthorsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Author &amp; Journalist Management
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Manage bylines, editorial titles, and public journalist profiles.
        </p>
      </div>
      <Suspense fallback={<AdminPageSkeleton />}>
        <AdminAuthorsContent />
      </Suspense>
    </div>
  );
}
