import { Suspense } from "react";
import { requireSession } from "@/server/auth/guards";
import { listComments } from "@/features/advertisements/services/admin-modules.service";
import { CommentsManager } from "@/components/admin/comments-manager";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";

async function AdminCommentsContent() {
  await requireSession("comments:moderate");
  const comments = await listComments();

  return <CommentsManager comments={comments} />;
}

export default function AdminCommentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Comments Moderation
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Review, approve, reject, reply to, or remove reader comments.
        </p>
      </div>
      <Suspense fallback={<AdminPageSkeleton />}>
        <AdminCommentsContent />
      </Suspense>
    </div>
  );
}
