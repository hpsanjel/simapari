"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Copy, Folder, Trash2, Upload } from "lucide-react";
import { isUnconfiguredExternalImage, isValidImageSrc } from "@/lib/images";
import type { MediaLibraryItem } from "@/features/media/services/media.service";
import { Input } from "@/components/ui/input";

interface MediaManagerProps {
  items: MediaLibraryItem[];
  canDelete: boolean;
}

const FOLDER_OPTIONS = [
  { value: "media", label: "General Media (simapari/media)" },
  { value: "articles/general", label: "Articles — General (simapari/articles/general)" },
  { value: "articles/national", label: "Articles — National (simapari/articles/national)" },
  { value: "articles/politics", label: "Articles — Politics (simapari/articles/politics)" },
  { value: "articles/business", label: "Articles — Business (simapari/articles/business)" },
  { value: "articles/sports", label: "Articles — Sports (simapari/articles/sports)" },
  { value: "authors", label: "Authors & Bylines (simapari/authors)" },
  { value: "advertisements", label: "Advertisements (simapari/advertisements)" },
] as const;

export function MediaManager({ items, canDelete }: MediaManagerProps) {
  const router = useRouter();
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [folder, setFolder] = useState("media");
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      if (alt.trim()) formData.append("alt", alt.trim());
      if (caption.trim()) formData.append("caption", caption.trim());

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = (await res.json()) as {
        success: boolean;
        data?: { media: MediaLibraryItem };
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error?.message || "Upload failed",
        });
        return;
      }
      setAlt("");
      setCaption("");
      setFeedback({
        type: "success",
        text: `Uploaded to ${json.data?.media.folder ?? folder} (${json.data?.media.storageProvider}).`,
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while uploading media.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, filename: string) => {
    if (!window.confirm(`Delete "${filename}"?`)) return;
    setDeletingId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/media/${id}`, { method: "DELETE" });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        error?: { message: string };
      } | null;

      if (!res.ok || json?.success === false) {
        setFeedback({
          type: "error",
          text: json?.error?.message || `Failed to delete "${filename}".`,
        });
        return;
      }

      setFeedback({
        type: "success",
        text: `Deleted "${filename}".`,
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: `Network error while deleting "${filename}".`,
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setFeedback({ type: "success", text: `Copied URL: ${url}` });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-sm border border-border bg-background p-5 space-y-4">
        <h2 className="font-heading text-lg font-bold">Upload New Media</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            aria-label="Target storage folder"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            className="h-8 rounded-sm border border-input bg-background px-2.5 text-sm"
          >
            {FOLDER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <Input
            placeholder="Alt text (accessibility & SEO)"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
          />
          <Input
            placeholder="Optional photo caption / credit"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-brand-crimson px-4 py-2 text-xs font-semibold text-white hover:bg-brand-crimson-dark">
          <Upload className="h-4 w-4" />
          <span>{uploading ? "Uploading..." : "Choose Image (Max 5 MB)"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                void handleUpload(f);
                e.target.value = "";
              }
            }}
          />
        </label>
        {feedback ? (
          <p
            role={feedback.type === "error" ? "alert" : "status"}
            className={`text-xs font-medium ${
              feedback.type === "error"
                ? "text-destructive"
                : "text-ink-secondary"
            }`}
          >
            {feedback.text}
          </p>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="rounded-sm border border-dashed border-border bg-background p-8 text-center text-sm text-ink-muted">
          No media assets uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-sm border border-border bg-background"
            >
              <div className="relative aspect-[3/2] bg-surface-elevated">
                {isValidImageSrc(item.url) ? (
                  <Image
                    src={item.url}
                    alt={item.alt || item.filename}
                    fill
                    unoptimized={isUnconfiguredExternalImage(item.url)}
                    sizes="320px"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="space-y-1.5 p-3 text-xs">
                <p className="truncate font-semibold text-foreground">
                  {item.filename}
                </p>
                <p className="flex items-center gap-1 truncate text-ink-muted">
                  <Folder className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.folder}</span>
                </p>
                <p className="text-ink-muted">
                  {(item.sizeBytes / 1024).toFixed(1)} KB • {item.storageProvider}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => void handleCopyUrl(item.url)}
                    className="inline-flex items-center gap-1 font-medium text-brand-crimson hover:underline"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy URL
                  </button>
                  {canDelete ? (
                    <button
                      type="button"
                      disabled={deletingId === item.id}
                      onClick={() => void handleDelete(item.id, item.filename)}
                      className="text-destructive hover:opacity-75 disabled:opacity-40"
                      aria-label={`Delete ${item.filename}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
