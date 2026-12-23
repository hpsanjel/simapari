"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { isUnconfiguredExternalImage, isValidImageSrc } from "@/lib/images";
import { hasPermission } from "@/config/permissions";
import type { ArticleStatus, SupportedLanguage, UserRole } from "@/types";
import type { AdminCategoryItem, AdminTagItem } from "@/features/categories/services/admin-category.service";
import type { AdminAuthorItem } from "@/features/authors/services/admin-author.service";
import type { AdminArticleDetail } from "@/features/articles/services/admin-article.service";
import { TipTapEditor } from "@/components/admin/tiptap-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ArticleEditorFormProps {
  mode: "create" | "edit";
  userRole: UserRole;
  categories: AdminCategoryItem[];
  tags: AdminTagItem[];
  authors: AdminAuthorItem[];
  initialArticle?: AdminArticleDetail;
}

export function ArticleEditorForm({
  mode,
  userRole,
  categories,
  tags,
  authors,
  initialArticle,
}: ArticleEditorFormProps) {
  const router = useRouter();
  const canPublish = hasPermission(userRole, "articles:publish");
  const canApprove = hasPermission(userRole, "articles:approve");

  const [title, setTitle] = useState(initialArticle?.title ?? "");
  const [slug, setSlug] = useState(initialArticle?.slug ?? "");
  const [subtitle, setSubtitle] = useState(initialArticle?.subtitle ?? "");
  const [excerpt, setExcerpt] = useState(initialArticle?.excerpt ?? "");
  const [content, setContent] = useState<Record<string, unknown>>(
    initialArticle?.content ?? { type: "doc", content: [{ type: "paragraph" }] }
  );
  const [categoryId, setCategoryId] = useState(
    initialArticle?.category.id || categories[0]?.id || ""
  );
  const [subcategoryId, setSubcategoryId] = useState(
    initialArticle?.subcategory?.id ?? ""
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    initialArticle?.tags ?? []
  );
  const [authorId, setAuthorId] = useState(
    initialArticle?.author.id || authors[0]?.id || ""
  );
  const [language, setLanguage] = useState<SupportedLanguage>(
    initialArticle?.language ?? "ne"
  );
  const [featuredImageUrl, setFeaturedImageUrl] = useState(
    initialArticle?.featuredImage?.url ?? ""
  );
  const [featuredImageAlt, setFeaturedImageAlt] = useState(
    initialArticle?.featuredImage?.alt ?? ""
  );
  const [featuredImageCaption, setFeaturedImageCaption] = useState(
    initialArticle?.featuredImage?.caption ?? ""
  );
  const [featured, setFeatured] = useState(initialArticle?.featured ?? false);
  const [breakingNews, setBreakingNews] = useState(
    initialArticle?.breakingNews ?? false
  );
  const [isOpinion, setIsOpinion] = useState(initialArticle?.isOpinion ?? false);
  const [isVideo, setIsVideo] = useState(initialArticle?.isVideo ?? false);
  const [videoUrl, setVideoUrl] = useState(initialArticle?.videoUrl ?? "");
  const [videoDuration, setVideoDuration] = useState(
    initialArticle?.videoDuration ?? ""
  );
  const [translationGroupId, setTranslationGroupId] = useState(
    initialArticle?.translationGroupId ?? ""
  );
  const [seoTitle, setSeoTitle] = useState(initialArticle?.seo?.title ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initialArticle?.seo?.description ?? ""
  );
  const [seoKeywords, setSeoKeywords] = useState(
    initialArticle?.seo?.keywords?.join(", ") ?? ""
  );
  const [scheduledAt, setScheduledAt] = useState(
    initialArticle?.scheduledAt
      ? initialArticle.scheduledAt.slice(0, 16)
      : ""
  );

  const [status, setStatus] = useState<ArticleStatus>(
    initialArticle?.status ?? "draft"
  );
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const buildPayload = () => ({
    title,
    slug: slug || undefined,
    subtitle: subtitle || undefined,
    excerpt: excerpt || undefined,
    content,
    featuredImage: featuredImageUrl
      ? {
          url: featuredImageUrl,
          alt: featuredImageAlt || title,
          caption: featuredImageCaption || undefined,
        }
      : null,
    category: categoryId,
    subcategory: subcategoryId || null,
    tags: selectedTags,
    author: authorId,
    featured,
    breakingNews,
    isOpinion,
    isVideo,
    videoUrl: videoUrl || undefined,
    videoDuration: videoDuration || undefined,
    language,
    translationGroupId: translationGroupId || undefined,
    seo: {
      title: seoTitle || undefined,
      description: seoDescription || undefined,
      keywords: seoKeywords
        ? seoKeywords
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean)
        : undefined,
    },
  });

  const handleSave = async (): Promise<string | null> => {
    setSaving(true);
    setFeedback(null);

    try {
      const endpoint =
        mode === "create"
          ? "/api/articles"
          : `/api/articles/${initialArticle!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });

      const json = (await res.json()) as {
        success: boolean;
        message?: string;
        data?: { article: AdminArticleDetail };
        error?: { message: string };
      };

      if (!res.ok || !json.success || !json.data?.article) {
        setFeedback({
          type: "error",
          text: json.error?.message || "Failed to save article",
        });
        return null;
      }

      setFeedback({
        type: "success",
        text: json.message || "Article saved successfully",
      });

      if (mode === "create") {
        router.push(`/admin/articles/${json.data.article.id}/edit`);
        router.refresh();
      } else {
        setSlug(json.data.article.slug);
        setStatus(json.data.article.status);
        router.refresh();
      }

      return json.data.article.id;
    } catch {
      setFeedback({ type: "error", text: "Network error while saving article" });
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleTransition = async (
    action:
      | "submit_review"
      | "approve"
      | "request_changes"
      | "publish"
      | "schedule"
      | "unpublish"
      | "archive"
  ) => {
    if (!initialArticle) return;
    if (action === "schedule" && !scheduledAt) {
      setFeedback({
        type: "error",
        text: "Please select a scheduled publication date and time first.",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      const saveRes = await fetch(`/api/articles/${initialArticle.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });

      if (!saveRes.ok) {
        const errJson = (await saveRes.json()) as { error?: { message: string } };
        setFeedback({
          type: "error",
          text: errJson.error?.message || "Failed to save changes before transition",
        });
        return;
      }

      const res = await fetch(`/api/articles/${initialArticle.id}/transition`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          ...(action === "schedule"
            ? { scheduledAt: new Date(scheduledAt).toISOString() }
            : {}),
        }),
      });

      const json = (await res.json()) as {
        success: boolean;
        message?: string;
        data?: { article: AdminArticleDetail };
        error?: { message: string };
      };

      if (!res.ok || !json.success || !json.data?.article) {
        setFeedback({
          type: "error",
          text: json.error?.message || "Workflow transition failed",
        });
        return;
      }

      setStatus(json.data.article.status);
      setFeedback({
        type: "success",
        text: `Status updated to "${json.data.article.status}".`,
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleCoverUpload = async (file: File) => {
    setUploadingCover(true);
    setFeedback(null);
    try {
      const selectedCategory = categories.find((c) => c.id === categoryId);
      const folder = selectedCategory?.slug
        ? `articles/${selectedCategory.slug}`
        : "articles/general";

      const formData = new FormData();
      formData.append("file", file);
      formData.append("alt", featuredImageAlt || title || file.name);
      formData.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = (await res.json()) as {
        success: boolean;
        data?: { media: { url: string; alt: string } };
        error?: { message: string };
      };
      if (!res.ok || !json.success || !json.data?.media) {
        setFeedback({
          type: "error",
          text: json.error?.message || "Cover image upload failed",
        });
        return;
      }
      setFeaturedImageUrl(json.data.media.url);
      if (!featuredImageAlt) setFeaturedImageAlt(json.data.media.alt);
    } finally {
      setUploadingCover(false);
    }
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  return (
    <div className="space-y-6">
      {feedback ? (
        <div
          role="status"
          className={`rounded-sm border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-900"
              : "border-destructive/40 bg-destructive/10 text-destructive"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-sm border border-border bg-background p-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Headline *
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter article headline (Nepali or English)"
                required
                className="h-10 text-base font-medium"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  URL Slug (auto-generated if blank)
                </label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="cross-border-energy-corridor"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                  className="h-8 w-full rounded-sm border border-input bg-background px-2.5 text-sm"
                >
                  <option value="ne">Nepali (नेपाली)</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Translation Group Key (Optional — links NE &amp; EN editions)
              </label>
              <Input
                value={translationGroupId}
                onChange={(e) => setTranslationGroupId(e.target.value)}
                placeholder="e.g. energy-corridor-2026"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Subtitle / Deck
              </label>
              <Input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Optional editorial subheadline"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Summary / Excerpt
              </label>
              <textarea
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Concise summary for article cards and feeds"
                className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Article Body (Structured TipTap JSON)
              </label>
              <TipTapEditor value={content} onChange={setContent} />
            </div>
          </div>

          <div className="rounded-sm border border-border bg-background p-5 space-y-4">
            <h2 className="font-heading text-base font-bold">SEO Metadata</h2>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                SEO Title
              </label>
              <Input
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Defaults to article headline"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                SEO Description
              </label>
              <textarea
                rows={2}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Meta description for search engines & social previews"
                className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                SEO Keywords (comma-separated)
              </label>
              <Input
                value={seoKeywords}
                onChange={(e) => setSeoKeywords(e.target.value)}
                placeholder="nepal, economy, energy"
              />
            </div>
          </div>
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-sm border border-border bg-background p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold">
                Publishing Workflow
              </h2>
              <span className="rounded-sm bg-surface-elevated px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-foreground">
                {status}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <Button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
              >
                {saving
                  ? "Saving..."
                  : mode === "create"
                    ? "Save as Draft"
                    : "Save Changes"}
              </Button>

              {mode === "edit" && status === "draft" ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving}
                  onClick={() => void handleTransition("submit_review")}
                >
                  Submit for Review
                </Button>
              ) : null}

              {mode === "edit" && canApprove && status === "review" ? (
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={saving}
                    onClick={() => void handleTransition("approve")}
                  >
                    Approve Article
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={saving}
                    onClick={() => void handleTransition("request_changes")}
                  >
                    Request Changes (Return to Draft)
                  </Button>
                </>
              ) : null}

              {mode === "edit" && canPublish && status !== "published" ? (
                <Button
                  type="button"
                  disabled={saving}
                  className="bg-emerald-700 text-white hover:bg-emerald-800"
                  onClick={() => void handleTransition("publish")}
                >
                  Publish Now
                </Button>
              ) : null}

              {mode === "edit" && canPublish && status === "published" ? (
                <Button
                  type="button"
                  variant="destructive"
                  disabled={saving}
                  onClick={() => void handleTransition("unpublish")}
                >
                  Unpublish (Move to Draft)
                </Button>
              ) : null}
            </div>

            {mode === "edit" && canPublish ? (
              <div className="border-t border-border pt-3 space-y-2">
                <label className="block text-xs font-medium text-ink-secondary">
                  Schedule Publication
                </label>
                <Input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full"
                  disabled={saving}
                  onClick={() => void handleTransition("schedule")}
                >
                  Schedule
                </Button>
              </div>
            ) : null}
          </div>

          <div className="rounded-sm border border-border bg-background p-5 space-y-4">
            <h2 className="font-heading text-base font-bold">
              Classification &amp; Attribution
            </h2>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-8 w-full rounded-sm border border-input bg-background px-2.5 text-sm"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Subcategory (Optional)
              </label>
              <select
                value={subcategoryId}
                onChange={(e) => setSubcategoryId(e.target.value)}
                className="h-8 w-full rounded-sm border border-input bg-background px-2.5 text-sm"
              >
                <option value="">None</option>
                {categories
                  .filter((c) => c.id !== categoryId)
                  .map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Author *
              </label>
              <select
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                className="h-8 w-full rounded-sm border border-input bg-background px-2.5 text-sm"
              >
                {authors.map((author) => (
                  <option key={author.id} value={author.id}>
                    {author.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                Tags
              </label>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => {
                  const selected = selectedTags.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.id)}
                      className={`rounded-sm border px-2 py-0.5 text-xs font-medium transition-colors ${
                        selected
                          ? "border-brand-crimson bg-brand-crimson text-white"
                          : "border-border bg-surface-paper text-ink-secondary hover:text-foreground"
                      }`}
                    >
                      #{tag.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-3 text-sm">
              {canPublish ? (
                <>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                    />
                    <span>Featured Lead Story</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={breakingNews}
                      onChange={(e) => setBreakingNews(e.target.checked)}
                    />
                    <span>Breaking News Ticker</span>
                  </label>
                </>
              ) : null}

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isOpinion}
                  onChange={(e) => setIsOpinion(e.target.checked)}
                />
                <span>Opinion / Editorial Column</span>
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isVideo}
                  onChange={(e) => setIsVideo(e.target.checked)}
                />
                <span>Video Story</span>
              </label>

              {isVideo ? (
                <div className="space-y-2 pt-2">
                  <Input
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="YouTube or Vimeo URL"
                  />
                  <Input
                    value={videoDuration}
                    onChange={(e) => setVideoDuration(e.target.value)}
                    placeholder="Duration (e.g. 04:30)"
                  />
                </div>
              ) : null}
            </div>
          </div>

          <div className="rounded-sm border border-border bg-background p-5 space-y-3">
            <h2 className="font-heading text-base font-bold">Featured Image</h2>

            {isValidImageSrc(featuredImageUrl) ? (
              <div className="relative aspect-video w-full overflow-hidden rounded-sm border border-border bg-surface-elevated">
                <Image
                  src={featuredImageUrl}
                  alt={featuredImageAlt || "Featured preview"}
                  fill
                  unoptimized={isUnconfiguredExternalImage(featuredImageUrl)}
                  sizes="360px"
                  className="object-cover"
                />
              </div>
            ) : null}

            {featuredImageUrl.trim().length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setFeaturedImageUrl("");
                  setFeaturedImageAlt("");
                  setFeaturedImageCaption("");
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-destructive hover:underline"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Remove image
              </button>
            ) : null}

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-border bg-surface-paper px-3 py-2.5 text-xs font-semibold text-foreground hover:border-brand-crimson">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{uploadingCover ? "Uploading..." : "Upload Image"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    void handleCoverUpload(f);
                    e.target.value = "";
                  }
                }}
              />
            </label>

            <Input
              value={featuredImageUrl}
              onChange={(e) => setFeaturedImageUrl(e.target.value)}
              placeholder="Or paste image URL"
            />
            <Input
              value={featuredImageAlt}
              onChange={(e) => setFeaturedImageAlt(e.target.value)}
              placeholder="Image alt text (accessibility)"
            />
            <Input
              value={featuredImageCaption}
              onChange={(e) => setFeaturedImageCaption(e.target.value)}
              placeholder="Photo caption & credit"
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
