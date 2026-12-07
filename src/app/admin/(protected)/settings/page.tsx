import { Suspense } from "react";
import { requireSession } from "@/server/auth/guards";
import { getSiteSettings } from "@/features/advertisements/services/admin-modules.service";
import { SettingsManager } from "@/components/admin/settings-manager";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";

async function AdminSettingsContent() {
  await requireSession("settings:manage");
  const settings = await getSiteSettings();

  return <SettingsManager initialSettings={settings} />;
}

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Website &amp; SEO Settings
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Configure publication metadata, breaking ticker visibility, and newsroom contact details.
        </p>
      </div>
      <Suspense fallback={<AdminPageSkeleton />}>
        <AdminSettingsContent />
      </Suspense>
    </div>
  );
}
