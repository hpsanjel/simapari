"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import type { AdminArticleSummary } from "@/features/articles/services/admin-article.service";
import type { AdminCategoryItem } from "@/features/categories/services/admin-category.service";
import type { PaginationMeta } from "@/types";
import { ARTICLE_STATUSES } from "@/constants";
import { formatEditorialDate } from "@/lib/date";
import { PaginationBar } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ArticlesTableClientProps {
  articles: AdminArticleSummary[];
  pagination: PaginationMeta;
  categories: AdminCategoryItem[];
  currentStatus: string;
  currentCategory: string;
  currentQuery: string;
  canDelete: boolean;
}

export function ArticlesTableClient({
  articles,
  pagination,
  categories,
  currentStatus,
  currentCategory,
  currentQuery,
  canDelete,
}: ArticlesTableClientProps) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (article: AdminArticleSummary) => {
    const confirmed = window.confirm(
      `Delete "${article.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(article.id);
    setError(null);

    try {
      const res = await fetch(`/api/articles/${article.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = (await res.json()) as { error?: { message: string } };
        setError(json.error?.message || "Failed to delete article");
        return;
      }
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <form
        action="/admin/articles"
        method="GET"
        className="flex flex-wrap items-center gap-3 rounded-sm border border-border bg-background p-4"
      >
        <Input
          name="q"
          defaultValue={currentQuery}
          placeholder="Search headline or slug..."
          className="max-w-xs"
        />

        <select
          name="status"
          defaultValue={currentStatus}
          className="h-8 rounded-sm border border-input bg-background px-2.5 text-sm"
        >
          <option value="all">All Statuses</option>
          {ARTICLE_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st.toUpperCase()}
            </option>
          ))}
        </select>

        <select
          name="category"
          defaultValue={currentCategory}
          className="h-8 rounded-sm border border-input bg-background px-2.5 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <Button type="submit" size="sm">
          Filter
        </Button>
      </form>

      {error ? (
        <div className="rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-sm border border-border bg-background">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-paper text-xs uppercase text-ink-muted">
              <th className="px-4 py-3">Headline</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Views</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {articles.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-ink-muted">
                  No articles match the current filters.
                </td>
              </tr>
            ) : (
              articles.map((article) => (
                <tr key={article.id} className="hover:bg-surface-paper/60">
                  <td className="max-w-md px-4 py-3 font-medium text-foreground">
                    <Link
                      href={`/admin/articles/${article.id}/edit`}
                      className="line-clamp-1 hover:text-brand-crimson"
                    >
                      {article.title}
                    </Link>
                    <p className="text-xs text-ink-muted">/{article.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-ink-secondary">
                    {article.category.name}
                  </td>
                  <td className="px-4 py-3 text-ink-secondary">
                    {article.author.name}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-sm bg-surface-elevated px-2 py-0.5 text-xs font-bold uppercase">
                      {article.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-ink-secondary">
                    {article.views.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-muted">
                    {formatEditorialDate(article.updatedAt, "en")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-3">
                      {article.status === "published" ? (
                        <Link
                          href={`/news/${article.slug}`}
                          target="_blank"
                          className="text-xs font-medium text-ink-secondary hover:text-foreground"
                        >
                          View
                        </Link>
                      ) : null}
                      <Link
                        href={`/admin/articles/${article.id}/edit`}
                        className="text-xs font-semibold text-brand-crimson hover:underline"
                      >
                        Edit
                      </Link>
                      {canDelete ? (
                        <button
                          type="button"
                          disabled={deletingId === article.id}
                          onClick={() => void handleDelete(article)}
                          aria-label={`Delete ${article.title}`}
                          className="text-destructive hover:opacity-80 disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <PaginationBar
        pagination={pagination}
        basePath="/admin/articles"
        extraParams={{
          q: currentQuery || undefined,
          status: currentStatus !== "all" ? currentStatus : undefined,
          category: currentCategory || undefined,
        }}
      />
    </div>
  );
}
