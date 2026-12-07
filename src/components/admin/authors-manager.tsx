"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import type { AdminAuthorItem } from "@/features/authors/services/admin-author.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AuthorsManager({ authors }: { authors: AdminAuthorItem[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/authors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          roleTitle: roleTitle || undefined,
          email: email || undefined,
          bio: bio || undefined,
          isActive: true,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setError(json.error?.message || "Failed to add author");
        return;
      }
      setName("");
      setRoleTitle("");
      setEmail("");
      setBio("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, authorName: string) => {
    if (!window.confirm(`Remove journalist profile "${authorName}"?`)) return;
    await fetch(`/api/authors/${id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-sm border border-border bg-background p-5 lg:col-span-4"
      >
        <h2 className="font-heading text-lg font-bold">Add Journalist / Author</h2>
        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : null}
        <Input
          required
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          placeholder="Title (e.g. Senior Correspondent)"
          value={roleTitle}
          onChange={(e) => setRoleTitle(e.target.value)}
        />
        <Input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <textarea
          rows={3}
          placeholder="Short editorial bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm"
        />
        <Button type="submit" disabled={saving} className="w-full">
          Add Author
        </Button>
      </form>

      <div className="rounded-sm border border-border bg-background p-5 lg:col-span-8">
        <h2 className="mb-3 font-heading text-lg font-bold">Newsroom Authors</h2>
        <div className="divide-y divide-border">
          {authors.map((author) => (
            <div
              key={author.id}
              className="flex items-start justify-between gap-4 py-3 text-sm"
            >
              <div>
                <p className="font-semibold text-foreground">{author.name}</p>
                <p className="text-xs text-brand-crimson">
                  {author.roleTitle || "Reporter"} • /{author.slug}
                </p>
                {author.bio ? (
                  <p className="mt-1 text-xs text-ink-secondary">{author.bio}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => void handleDelete(author.id, author.name)}
                aria-label={`Delete ${author.name}`}
                className="text-destructive hover:opacity-75"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
