"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import type { AdminCommentItem } from "@/features/advertisements/services/admin-modules.service";
import type { CommentStatus } from "@/lib/mongodb/models";

export function CommentsManager({ comments }: { comments: AdminCommentItem[] }) {
  const router = useRouter();

  const updateStatus = async (id: string, status: CommentStatus) => {
    await fetch(`/api/comments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this comment?")) return;
    await fetch(`/api/comments/${id}`, { method: "DELETE" });
    router.refresh();
  };

  if (comments.length === 0) {
    return (
      <div className="rounded-sm border border-dashed border-border bg-background p-8 text-center text-sm text-ink-muted">
        No reader comments pending or stored yet.
      </div>
    );
  }

  return (
    <div className="divide-y divide-border rounded-sm border border-border bg-background">
      {comments.map((comment) => (
        <div
          key={comment.id}
          className="flex flex-wrap items-start justify-between gap-4 p-4 text-sm"
        >
          <div className="space-y-1">
            <p className="font-semibold text-foreground">
              {comment.authorName}{" "}
              <span className="text-xs font-normal text-ink-muted">
                ({comment.authorEmail}) on {comment.articleTitle}
              </span>
            </p>
            <p className="text-ink-secondary">{comment.body}</p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-sm bg-surface-elevated px-2 py-0.5 font-bold uppercase">
              {comment.status}
            </span>
            <button
              type="button"
              onClick={() => void updateStatus(comment.id, "approved")}
              className="font-semibold text-emerald-700 hover:underline"
            >
              Approve
            </button>
            <button
              type="button"
              onClick={() => void updateStatus(comment.id, "rejected")}
              className="font-semibold text-amber-700 hover:underline"
            >
              Reject
            </button>
            <button
              type="button"
              onClick={() => void handleDelete(comment.id)}
              aria-label="Delete comment"
              className="text-destructive hover:opacity-75"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
