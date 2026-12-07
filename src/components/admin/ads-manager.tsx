"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Calendar,
  ExternalLink,
  Pencil,
  Smartphone,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  AD_PLACEMENT_SLOTS,
  AD_SLOT_META,
  type AdPlacementSlot,
} from "@/constants/ads";
import { isUnconfiguredExternalImage, isValidImageSrc } from "@/lib/images";
import type { AdminAdvertisementItem } from "@/features/advertisements/services/admin-modules.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function toDateInputValue(iso?: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

function getScheduleStatus(ad: AdminAdvertisementItem): {
  label: string;
  className: string;
} {
  if (!ad.isActive) {
    return {
      label: "Paused",
      className: "bg-surface-elevated text-ink-muted",
    };
  }
  const now = Date.now();
  if (ad.startsAt && new Date(ad.startsAt).getTime() > now) {
    return {
      label: "Scheduled",
      className: "bg-amber-100 text-amber-900",
    };
  }
  if (ad.endsAt && new Date(ad.endsAt).getTime() < now) {
    return {
      label: "Expired",
      className: "bg-rose-100 text-rose-900",
    };
  }
  return {
    label: "Live",
    className: "bg-emerald-100 text-emerald-900",
  };
}

export function AdsManager({ ads }: { ads: AdminAdvertisementItem[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slot, setSlot] = useState<AdPlacementSlot>("header_leaderboard");
  const [imageUrl, setImageUrl] = useState("");
  const [mobileImageUrl, setMobileImageUrl] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [uploadingField, setUploadingField] = useState<
    "desktop" | "mobile" | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const selectedMeta = AD_SLOT_META[slot];

  const resetForm = (nextSlot?: AdPlacementSlot) => {
    setEditingId(null);
    setTitle("");
    if (nextSlot) setSlot(nextSlot);
    setImageUrl("");
    setMobileImageUrl("");
    setTargetUrl("");
    setAltText("");
    setStartsAt("");
    setEndsAt("");
    setIsActive(true);
  };

  const startEdit = (ad: AdminAdvertisementItem) => {
    setEditingId(ad.id);
    setTitle(ad.title);
    setSlot(ad.slot);
    setImageUrl(ad.imageUrl ?? "");
    setMobileImageUrl(ad.mobileImageUrl ?? "");
    setTargetUrl(ad.targetUrl ?? "");
    setAltText(ad.altText ?? "");
    setStartsAt(toDateInputValue(ad.startsAt));
    setEndsAt(toDateInputValue(ad.endsAt));
    setIsActive(ad.isActive);
    setFeedback(null);
  };

  const handleImageUpload = async (
    file: File,
    target: "desktop" | "mobile"
  ) => {
    setUploadingField(target);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "advertisements");
      formData.append(
        "alt",
        altText.trim() || title.trim() || `${selectedMeta.label} advertisement`
      );

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { media: { url: string; alt: string } };
        error?: { message: string };
      };

      if (!res.ok || !json.success || !json.data?.media) {
        setFeedback({
          type: "error",
          text: json.error?.message || "Banner upload failed",
        });
        return;
      }

      if (target === "desktop") {
        setImageUrl(json.data.media.url);
      } else {
        setMobileImageUrl(json.data.media.url);
      }
      if (!altText.trim() && json.data.media.alt) {
        setAltText(json.data.media.alt);
      }
      setFeedback({
        type: "success",
        text: `${
          target === "desktop" ? "Desktop" : "Mobile"
        } banner uploaded to simapari/advertisements.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while uploading banner image.",
      });
    } finally {
      setUploadingField(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      title: title.trim(),
      slot,
      imageUrl: imageUrl.trim(),
      mobileImageUrl: mobileImageUrl.trim(),
      targetUrl: targetUrl.trim(),
      altText: altText.trim(),
      isActive,
      startsAt: startsAt ? `${startsAt}T00:00:00.000Z` : null,
      endsAt: endsAt ? `${endsAt}T23:59:59.999Z` : null,
    };

    try {
      const endpoint = editingId
        ? `/api/advertisements/${editingId}`
        : "/api/advertisements";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        success?: boolean;
        error?: { message: string };
      };

      if (!res.ok || json.success === false) {
        setFeedback({
          type: "error",
          text: json.error?.message || "Could not save advertisement placement.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: editingId
          ? "Advertisement placement updated."
          : "Advertisement placement created.",
      });
      resetForm();
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while saving advertisement placement.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (ad: AdminAdvertisementItem) => {
    setFeedback(null);
    const res = await fetch(`/api/advertisements/${ad.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !ad.isActive }),
    });
    if (!res.ok) {
      setFeedback({ type: "error", text: "Failed to update ad status." });
      return;
    }
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete advertisement placement?")) return;
    setFeedback(null);
    const res = await fetch(`/api/advertisements/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setFeedback({ type: "error", text: "Failed to delete placement." });
      return;
    }
    if (editingId === id) {
      resetForm();
    }
    router.refresh();
  };

  // Determine which ad currently wins each slot on the public site
  const liveAdBySlot = new Map<AdPlacementSlot, AdminAdvertisementItem>();
  for (const ad of ads) {
    const status = getScheduleStatus(ad);
    if (status.label === "Live" && !liveAdBySlot.has(ad.slot)) {
      liveAdBySlot.set(ad.slot, ad);
    }
  }

  return (
    <div className="space-y-6">
      {/* Slot Coverage Overview */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {AD_PLACEMENT_SLOTS.map((slotKey) => {
          const meta = AD_SLOT_META[slotKey];
          const liveAd = liveAdBySlot.get(slotKey);
          const isSelected = slot === slotKey;

          return (
            <button
              key={slotKey}
              type="button"
              onClick={() => setSlot(slotKey)}
              className={`rounded-sm border p-4 text-left transition-colors ${
                isSelected
                  ? "border-brand-crimson bg-brand-crimson/[0.04]"
                  : "border-border bg-background hover:border-foreground/30"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading text-sm font-bold text-foreground">
                  {meta.label}
                </span>
                <span
                  className={`rounded-sm px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase ${
                    liveAd
                      ? "bg-emerald-100 text-emerald-900"
                      : "bg-surface-elevated text-ink-muted"
                  }`}
                >
                  {liveAd ? "Live" : "Promo Box"}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-secondary">{meta.location}</p>
              <p className="mt-1.5 text-[0.6875rem] text-ink-muted tabular-nums">
                Desktop: {meta.recommendedDesktop} · Mobile: {meta.recommendedMobile}
              </p>
              {liveAd ? (
                <p className="mt-2 truncate text-xs font-medium text-foreground">
                  Active: {liveAd.title}
                </p>
              ) : (
                <p className="mt-2 text-xs text-ink-muted">
                  Showing “Advertise With Us” card
                </p>
              )}
            </button>
          );
        })}
      </div>

      {feedback ? (
        <div
          role="status"
          className={`rounded-sm border px-4 py-2.5 text-sm font-medium ${
            feedback.type === "error"
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-emerald-300 bg-emerald-50 text-emerald-900"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Create / Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-sm border border-border bg-background p-5 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-lg font-bold">
              {editingId ? "Edit Placement" : "Add Placement"}
            </h2>
            {editingId ? (
              <button
                type="button"
                onClick={() => resetForm()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
                Cancel edit
              </button>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ad-title"
              className="block text-xs font-semibold uppercase tracking-wide text-ink-secondary"
            >
              Sponsor / Campaign Title
            </label>
            <Input
              id="ad-title"
              required
              placeholder="e.g. Himalayan Bank — Autumn Campaign"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ad-slot"
              className="block text-xs font-semibold uppercase tracking-wide text-ink-secondary"
            >
              Where Should This Ad Appear?
            </label>
            <select
              id="ad-slot"
              value={slot}
              onChange={(e) => setSlot(e.target.value as AdPlacementSlot)}
              className="h-9 w-full rounded-sm border border-input bg-background px-2.5 text-sm"
            >
              {AD_PLACEMENT_SLOTS.map((key) => (
                <option key={key} value={key}>
                  {AD_SLOT_META[key].label} — {AD_SLOT_META[key].location}
                </option>
              ))}
            </select>
            <p className="text-[0.6875rem] text-ink-muted">
              Recommended: Desktop {selectedMeta.recommendedDesktop}, Mobile{" "}
              {selectedMeta.recommendedMobile}
            </p>
          </div>

          {/* Desktop Creative Upload + URL */}
          <div className="space-y-2 rounded-sm border border-rule-hairline bg-surface-paper p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">
                Desktop Banner Image
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-brand-crimson px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-crimson-dark">
                <Upload className="h-3.5 w-3.5" />
                <span>
                  {uploadingField === "desktop"
                    ? "Uploading..."
                    : "Upload Desktop Banner"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                  disabled={uploadingField !== null}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void handleImageUpload(file, "desktop");
                      e.target.value = "";
                    }
                  }}
                />
              </label>
            </div>
            <Input
              placeholder="Or paste Desktop Image URL (https://... or /...)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            {imageUrl && isValidImageSrc(imageUrl) ? (
              <div className="relative mt-2 overflow-hidden rounded-sm border border-border bg-background p-1.5">
                <div className="relative h-20 w-full">
                  <Image
                    src={imageUrl}
                    alt={altText || title || "Desktop banner preview"}
                    fill
                    unoptimized={isUnconfiguredExternalImage(imageUrl)}
                    className="object-contain"
                    sizes="360px"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
                  className="mt-1 inline-flex items-center gap-1 text-[0.6875rem] font-medium text-destructive hover:underline"
                >
                  <X className="h-3 w-3" />
                  Remove desktop image
                </button>
              </div>
            ) : null}
          </div>

          {/* Mobile Creative Upload + URL */}
          <div className="space-y-2 rounded-sm border border-rule-hairline bg-surface-paper p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-foreground">
                <Smartphone className="h-3.5 w-3.5 text-ink-muted" />
                Mobile Banner Image (Optional)
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-elevated">
                <Upload className="h-3.5 w-3.5" />
                <span>
                  {uploadingField === "mobile"
                    ? "Uploading..."
                    : "Upload Mobile Banner"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                  disabled={uploadingField !== null}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void handleImageUpload(file, "mobile");
                      e.target.value = "";
                    }
                  }}
                />
              </label>
            </div>
            <p className="text-[0.6875rem] text-ink-muted">
              Optional {selectedMeta.recommendedMobile} image for phones. If
              empty, the desktop banner scales automatically.
            </p>
            <Input
              placeholder="Or paste Mobile Image URL (optional)"
              value={mobileImageUrl}
              onChange={(e) => setMobileImageUrl(e.target.value)}
            />
            {mobileImageUrl && isValidImageSrc(mobileImageUrl) ? (
              <div className="relative mt-2 overflow-hidden rounded-sm border border-border bg-background p-1.5">
                <div className="relative h-16 w-full">
                  <Image
                    src={mobileImageUrl}
                    alt={altText || title || "Mobile banner preview"}
                    fill
                    unoptimized={isUnconfiguredExternalImage(mobileImageUrl)}
                    className="object-contain"
                    sizes="320px"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setMobileImageUrl("")}
                  className="mt-1 inline-flex items-center gap-1 text-[0.6875rem] font-medium text-destructive hover:underline"
                >
                  <X className="h-3 w-3" />
                  Remove mobile image
                </button>
              </div>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ad-target-url"
              className="block text-xs font-semibold uppercase tracking-wide text-ink-secondary"
            >
              Destination Link
            </label>
            <Input
              id="ad-target-url"
              placeholder="https://sponsor-website.com"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ad-alt-text"
              className="block text-xs font-semibold uppercase tracking-wide text-ink-secondary"
            >
              Image Alt Text (Optional)
            </label>
            <Input
              id="ad-alt-text"
              placeholder="Accessible description of the banner"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="ad-starts-at"
                className="block text-xs font-semibold uppercase tracking-wide text-ink-secondary"
              >
                Start Date (Optional)
              </label>
              <Input
                id="ad-starts-at"
                type="date"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="ad-ends-at"
                className="block text-xs font-semibold uppercase tracking-wide text-ink-secondary"
              >
                End Date (Optional)
              </label>
              <Input
                id="ad-ends-at"
                type="date"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-brand-crimson"
            />
            <span>Active on website (within schedule if dates are set)</span>
          </label>

          <Button
            type="submit"
            disabled={saving || uploadingField !== null}
            className="w-full"
          >
            {saving
              ? "Saving..."
              : editingId
              ? "Save Changes"
              : "Publish Placement"}
          </Button>
        </form>

        {/* Placements List */}
        <div className="rounded-sm border border-border bg-background p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-heading text-lg font-bold">
              Configured Placements ({ads.length})
            </h2>
            <span className="text-xs text-ink-muted">
              Most recently updated live ad wins each slot
            </span>
          </div>

          <div className="divide-y divide-border">
            {ads.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-muted">
                No advertisement placements configured yet. Public pages are
                currently displaying “Advertise With Simapari” promo boxes.
              </p>
            ) : (
              ads.map((ad) => {
                const status = getScheduleStatus(ad);
                const meta = AD_SLOT_META[ad.slot];
                const previewSrc =
                  (ad.imageUrl && isValidImageSrc(ad.imageUrl) && ad.imageUrl) ||
                  (ad.mobileImageUrl &&
                    isValidImageSrc(ad.mobileImageUrl) &&
                    ad.mobileImageUrl) ||
                  null;

                return (
                  <div
                    key={ad.id}
                    className="flex flex-col justify-between gap-4 py-4 text-sm sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-sm border border-border bg-surface-paper">
                        {previewSrc ? (
                          <Image
                            src={previewSrc}
                            alt={ad.altText || ad.title}
                            fill
                            unoptimized={isUnconfiguredExternalImage(
                              previewSrc
                            )}
                            className="object-contain p-1"
                            sizes="96px"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center px-1 text-center text-[0.625rem] font-semibold uppercase text-ink-muted">
                            Text Ad
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate font-semibold text-foreground">
                            {ad.title}
                          </p>
                          <span
                            className={`rounded-sm px-2 py-0.5 text-[0.6875rem] font-semibold ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                          <span className="font-medium text-ink-secondary">
                            {meta?.label ?? ad.slot}
                          </span>
                          {ad.mobileImageUrl ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700">
                              <Smartphone className="h-3 w-3" />
                              Mobile creative
                            </span>
                          ) : null}
                          {ad.startsAt || ad.endsAt ? (
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Calendar className="h-3 w-3" />
                              {ad.startsAt ? toDateInputValue(ad.startsAt) : "Now"}{" "}
                              → {ad.endsAt ? toDateInputValue(ad.endsAt) : "Ongoing"}
                            </span>
                          ) : null}
                        </div>

                        {ad.targetUrl ? (
                          <a
                            href={ad.targetUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex max-w-full items-center gap-1 truncate text-xs text-brand-crimson hover:underline"
                          >
                            <ExternalLink className="h-3 w-3 shrink-0" />
                            <span className="truncate">{ad.targetUrl}</span>
                          </a>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => startEdit(ad)}
                        aria-label={`Edit ${ad.title}`}
                        className="inline-flex items-center gap-1 rounded-sm border border-border px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-surface-elevated"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggle(ad)}
                        className={`rounded-sm px-2.5 py-1 text-xs font-semibold ${
                          ad.isActive
                            ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                            : "bg-surface-elevated text-ink-muted hover:text-foreground"
                        }`}
                      >
                        {ad.isActive ? "Pause" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(ad.id)}
                        aria-label={`Delete ${ad.title}`}
                        className="rounded-sm p-1.5 text-destructive transition-colors hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
