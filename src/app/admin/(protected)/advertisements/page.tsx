import { Suspense } from "react";
import { requireSession } from "@/server/auth/guards";
import { listAdvertisements } from "@/features/advertisements/services/admin-modules.service";
import { AdsManager } from "@/components/admin/ads-manager";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";

async function AdminAdsContent() {
  await requireSession("ads:manage");
  const ads = await listAdvertisements();

  return <AdsManager ads={ads} />;
}

export default function AdminAdsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Advertisement Management
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Upload desktop and mobile creatives, schedule campaigns, and assign
          placements across header, sidebar, inline, and footer slots.
        </p>
      </div>
      <Suspense fallback={<AdminPageSkeleton />}>
        <AdminAdsContent />
      </Suspense>
    </div>
  );
}
