import { Suspense } from "react";
import { hasPermission } from "@/config/permissions";
import { requireSession } from "@/server/auth/guards";
import { listMediaLibrary } from "@/features/media/services/media.service";
import { MediaManager } from "@/components/admin/media-manager";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";

async function AdminMediaContent() {
  const session = await requireSession("media:upload");
  const items = await listMediaLibrary();

  return (
    <MediaManager
      items={items}
      canDelete={hasPermission(session.role, "media:delete")}
    />
  );
}

export default function AdminMediaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Media Library
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Upload, inspect, and manage editorial photographs and thumbnails.
        </p>
      </div>
      <Suspense fallback={<AdminPageSkeleton />}>
        <AdminMediaContent />
      </Suspense>
    </div>
  );
}
