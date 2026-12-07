"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { SiteSettingsDTO } from "@/features/advertisements/services/admin-modules.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SettingsManager({
  initialSettings,
}: {
  initialSettings: SiteSettingsDTO;
}) {
  const router = useRouter();
  const [form, setForm] = useState<SiteSettingsDTO>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSavedMsg("Website & SEO settings saved.");
        router.refresh();
      } else {
        setSavedMsg("Failed to save settings.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-sm border border-border bg-background p-6"
    >
      {savedMsg ? (
        <p className="rounded-sm border border-border bg-surface-paper px-3 py-2 text-sm font-medium">
          {savedMsg}
        </p>
      ) : null}

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
          Publication Name
        </label>
        <Input
          required
          value={form.siteName}
          onChange={(e) => setForm({ ...form, siteName: e.target.value })}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
          Tagline / SEO Subtitle
        </label>
        <Input
          value={form.siteTagline}
          onChange={(e) => setForm({ ...form, siteTagline: e.target.value })}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
          Footer Editorial Bio
        </label>
        <textarea
          rows={3}
          value={form.footerAbout}
          onChange={(e) => setForm({ ...form, footerAbout: e.target.value })}
          className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
          Newsroom Contact Email
        </label>
        <Input
          type="email"
          required
          value={form.contactEmail}
          onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.breakingTickerEnabled}
          onChange={(e) =>
            setForm({ ...form, breakingTickerEnabled: e.target.checked })
          }
        />
        <span>Enable Breaking News Ticker on Homepage</span>
      </label>

      <Button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save Settings"}
      </Button>
    </form>
  );
}
