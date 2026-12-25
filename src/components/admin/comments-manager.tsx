"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CornerDownRight, MessageSquareReply, Trash2 } from "lucide-react";
import type { AdminCommentItem } from "@/features/advertisements/services/admin-modules.service";
import type { CommentStatus } from "@/lib/mongodb/models";
import { formatEditorialDate } from "@/lib/date";
import { Button } from "@/components/ui/button";

function statusBadgeClass(status: CommentStatus): string {
  switch (status) {
    case "approved":
      return "bg-emerald-100 text-emerald-800";
    case "pending":
      return "bg-amber-100 text-amber-800";
    case "rejected":
    case "spam":
      return "bg-rose-100 text-rose-800";
    default:
      return "bg-surface-elevated text-foreground";
  }
}

export function CommentsManager({ comments }: { comments: AdminCommentItem[] }) {
  const router = useRouter();
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [approveWithReply, setApproveWithReply] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const patchComment = async (
    id: string,
    payload: { status?: CommentStatus; replyBody?: string | null }
  ): Promise<boolean> => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/comments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        setError(json?.error?.message || "Failed to update comment.");
        return false;
      }
      router.refresh();
      return true;
    } catch {
      setError("Network error while updating comment.");
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this comment?")) return;
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/comments/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = (await res.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        setError(json?.error?.message || "Failed to delete comment.");
        return;
      }
      if (replyingToId === id) {
        setReplyingToId(null);
        setReplyDraft("");
      }
      router.refresh();
    } catch {
      setError("Network error while deleting comment.");
    } finally {
      setBusyId(null);
    }
  };

  const openReplyEditor = (comment: AdminCommentItem) => {
    setError(null);
    setReplyingToId(comment.id);
    setReplyDraft(comment.adminReply?.body ?? "");
    setApproveWithReply(comment.status !== "approved");
  };

  const closeReplyEditor = () => {
    setReplyingToId(null);
    setReplyDraft("");
    setError(null);
  };

  const handleReplySubmit = async (e: FormEvent, comment: AdminCommentItem) => {
    e.preventDefault();
    const trimmed = replyDraft.trim();
    if (!trimmed) {
      setError("Reply cannot be empty.");
      return;
    }

    const payload: { status?: CommentStatus; replyBody: string } = {
      replyBody: trimmed,
    };
    if (comment.status !== "approved" && approveWithReply) {
      payload.status = "approved";
    }

    const ok = await patchComment(comment.id, payload);
    if (ok) {
      setReplyingToId(null);
      setReplyDraft("");
    }
  };

  const handleRemoveReply = async (id: string) => {
    if (!window.confirm("Remove this editorial reply?")) return;
    const ok = await patchComment(id, { replyBody: null });
    if (ok && replyingToId === id) {
      setReplyingToId(null);
      setReplyDraft("");
    }
  };

  if (comments.length === 0) {
    return (
      <div className="rounded-sm border border-dashed border-border bg-background p-8 text-center text-sm text-ink-muted">
        No reader comments pending or stored yet.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error ? (
        <div
          role="alert"
          className="rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm text-destructive"
        >
          {error}
        </div>
      ) : null}

      <div className="divide-y divide-border rounded-sm border border-border bg-background">
        {comments.map((comment) => {
          const isReplying = replyingToId === comment.id;
          const isBusy = busyId === comment.id;

          return (
            <div key={comment.id} className="space-y-3 p-4 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-semibold text-foreground">
                    {comment.authorName}{" "}
                    <span className="text-xs font-normal text-ink-muted">
                      ({comment.authorEmail}) on{" "}
                      {comment.articleSlug ? (
                        <Link
                          href={`/news/${comment.articleSlug}`}
                          target="_blank"
                          className="underline-offset-2 hover:text-brand-crimson hover:underline"
                        >
                          {comment.articleTitle}
                        </Link>
                      ) : (
                        comment.articleTitle
                      )}{" "}
                      · {formatEditorialDate(comment.createdAt, "en")}
                    </span>
                  </p>
                  <p className="whitespace-pre-line text-ink-secondary">
                    {comment.body}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-3 text-xs">
                  <span
                    className={`rounded-sm px-2 py-0.5 font-bold uppercase ${statusBadgeClass(comment.status)}`}
                  >
                    {comment.status}
                  </span>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openReplyEditor(comment)}
                    className="inline-flex items-center gap-1 font-semibold text-brand-navy hover:underline disabled:opacity-50"
                  >
                    <MessageSquareReply className="h-3.5 w-3.5" aria-hidden="true" />
                    {comment.adminReply ? "Edit Reply" : "Reply"}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void patchComment(comment.id, { status: "approved" })}
                    className="font-semibold text-emerald-700 hover:underline disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void patchComment(comment.id, { status: "rejected" })}
                    className="font-semibold text-amber-700 hover:underline disabled:opacity-50"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDelete(comment.id)}
                    aria-label="Delete comment"
                    className="text-destructive hover:opacity-75 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {comment.adminReply && !isReplying ? (
                <div className="ml-4 rounded-sm border-l-2 border-brand-crimson bg-surface-paper px-3.5 py-2.5 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                      <CornerDownRight
                        className="h-3.5 w-3.5 text-brand-crimson"
                        aria-hidden="true"
                      />
                      <span>{comment.adminReply.authorName}</span>
                      <span className="rounded-sm bg-brand-navy px-1.5 py-0.5 text-[0.625rem] font-bold uppercase tracking-[0.06em] text-white">
                        Editorial
                      </span>
                      <span className="font-normal text-ink-muted">
                        · {formatEditorialDate(comment.adminReply.repliedAt, "en")}
                      </span>
                    </span>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleRemoveReply(comment.id)}
                      className="text-xs font-medium text-destructive hover:underline disabled:opacity-50"
                    >
                      Remove Reply
                    </button>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-ink-secondary">
                    {comment.adminReply.body}
                  </p>
                  {comment.status !== "approved" ? (
                    <p className="mt-1.5 text-xs text-amber-700">
                      This comment is currently {comment.status}; approve it to show the comment and reply on the article page.
                    </p>
                  ) : null}
                </div>
              ) : null}

              {isReplying ? (
                <form
                  onSubmit={(e) => void handleReplySubmit(e, comment)}
                  className="ml-4 space-y-3 rounded-sm border border-border bg-surface-paper p-3.5"
                >
                  <label
                    htmlFor={`reply-${comment.id}`}
                    className="block text-xs font-semibold uppercase tracking-[0.06em] text-ink-secondary"
                  >
                    Editorial Reply to {comment.authorName}
                  </label>
                  <textarea
                    id={`reply-${comment.id}`}
                    rows={3}
                    maxLength={2000}
                    required
                    placeholder="Write a public reply that will appear under this comment..."
                    value={replyDraft}
                    onChange={(e) => setReplyDraft(e.target.value)}
                    className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {comment.status !== "approved" ? (
                      <label className="flex items-center gap-2 text-xs text-ink-secondary">
                        <input
                          type="checkbox"
                          checked={approveWithReply}
                          onChange={(e) => setApproveWithReply(e.target.checked)}
                        />
                        <span>Approve comment and publish reply immediately</span>
                      </label>
                    ) : (
                      <span className="text-xs text-ink-muted">
                        This reply will appear publicly beneath the comment.
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isBusy}
                        onClick={closeReplyEditor}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" size="sm" disabled={isBusy}>
                        {isBusy
                          ? "Saving..."
                          : comment.adminReply
                            ? "Save Reply"
                            : "Post Reply"}
                      </Button>
                    </div>
                  </div>
                </form>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
