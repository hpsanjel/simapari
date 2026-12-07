"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import type {
  AdminCategoryItem,
  AdminTagItem,
} from "@/features/categories/services/admin-category.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CategoriesManagerProps {
  categories: AdminCategoryItem[];
  tags: AdminTagItem[];
}

export function CategoriesManager({ categories, tags }: CategoriesManagerProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [nameNe, setNameNe] = useState("");
  const [parent, setParent] = useState("");
  const [order, setOrder] = useState("0");
  const [description, setDescription] = useState("");
  const [tagName, setTagName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleCreateCategory = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          nameNe: nameNe || undefined,
          parent: parent || null,
          order: Number(order) || 0,
          description: description || undefined,
          showInNav: true,
          isActive: true,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setError(json.error?.message || "Failed to create category");
        return;
      }
      setName("");
      setNameNe("");
      setParent("");
      setOrder("0");
      setDescription("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (id: string, catName: string) => {
    if (!window.confirm(`Delete category "${catName}"?`)) return;
    await fetch(`/api/categories/${id}`, { method: "DELETE" });
    router.refresh();
  };

  const handleCreateTag = async (e: FormEvent) => {
    e.preventDefault();
    if (!tagName.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: tagName.trim() }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setError(json.error?.message || "Failed to create tag");
        return;
      }
      setTagName("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTag = async (id: string) => {
    await fetch(`/api/tags/${id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="space-y-8">
      {error ? (
        <div className="rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreateCategory}
          className="space-y-4 rounded-sm border border-border bg-background p-5 lg:col-span-4"
        >
          <h2 className="font-heading text-lg font-bold">Add Category / Subcategory</h2>
          <Input
            required
            placeholder="Category Name (English)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            placeholder="Nepali Name (e.g. राष्ट्रिय)"
            value={nameNe}
            onChange={(e) => setNameNe(e.target.value)}
          />
          <select
            value={parent}
            onChange={(e) => setParent(e.target.value)}
            className="h-8 w-full rounded-sm border border-input bg-background px-2.5 text-sm"
          >
            <option value="">Top-level Category</option>
            {categories
              .filter((c) => !c.parent)
              .map((cat) => (
                <option key={cat.id} value={cat.id}>
                  Subcategory of: {cat.name}
                </option>
              ))}
          </select>
          <Input
            type="number"
            min={0}
            placeholder="Nav Order"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
          />
          <Input
            placeholder="Short description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Button type="submit" disabled={saving} className="w-full">
            Save Category
          </Button>
        </form>

        <div className="rounded-sm border border-border bg-background p-5 lg:col-span-8">
          <h2 className="mb-3 font-heading text-lg font-bold">Categories</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-ink-muted">
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Slug</th>
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="py-2.5 pr-3 font-medium">
                      {cat.parent ? "↳ " : ""}
                      {cat.name}{" "}
                      {cat.nameNe ? (
                        <span className="text-xs text-ink-muted">({cat.nameNe})</span>
                      ) : null}
                    </td>
                    <td className="py-2.5 pr-3 text-ink-muted">/{cat.slug}</td>
                    <td className="py-2.5 pr-3 tabular-nums">{cat.order}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => void handleDeleteCategory(cat.id, cat.name)}
                        className="text-destructive hover:opacity-75"
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="rounded-sm border border-border bg-background p-5 space-y-4">
        <h2 className="font-heading text-lg font-bold">Tags</h2>
        <form onSubmit={handleCreateTag} className="flex max-w-md gap-2">
          <Input
            required
            placeholder="New tag name..."
            value={tagName}
            onChange={(e) => setTagName(e.target.value)}
          />
          <Button type="submit" disabled={saving}>
            Add Tag
          </Button>
        </form>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-2 rounded-sm border border-border bg-surface-paper px-2.5 py-1 text-xs font-medium"
            >
              #{tag.name}
              <button
                type="button"
                onClick={() => void handleDeleteTag(tag.id)}
                aria-label={`Delete tag ${tag.name}`}
                className="text-ink-muted hover:text-destructive"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
