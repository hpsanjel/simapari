"use client";

import { useState, type FormEvent } from "react";
import { CornerDownRight, MessageSquare } from "lucide-react";
import type { PublicCommentItem } from "@/features/comments/services/public-comment.service";
import { formatEditorialDate } from "@/lib/date";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ArticleCommentsProps {
  articleId: string;
  initialComments: PublicCommentItem[];
  heading?: string;
}

export function ArticleComments({
  articleId,
  initialComments,
  heading = "Reader Comments",
}: ArticleCommentsProps) {
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/articles/${articleId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName, authorEmail, body }),
      });

      const json = (await res.json()) as {
        success: boolean;
        message?: string;
        error?: { message: string };
      };

      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error?.message || "Unable to submit comment",
        });
        return;
      }

      setAuthorName("");
      setAuthorEmail("");
      setBody("");
      setFeedback({
        type: "success",
        text:
          json.message ||
          "Thank you. Your comment is awaiting editorial approval.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while submitting comment.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label={heading}
      className="mt-10 space-y-6 border-t-2 border-rule-strong pt-6"
    >
      <div className="flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-brand-crimson" aria-hidden="true" />
        <h2 className="font-heading text-xl font-bold text-foreground">
          {heading} ({initialComments.length})
        </h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-sm border border-rule-hairline bg-surface-paper p-5"
      >
        <h3 className="text-sm font-bold uppercase tracking-[0.06em] text-foreground">
          Join the Discussion
        </h3>

        {feedback ? (
          <div
            role="status"
            className={`rounded-sm border px-3 py-2 text-sm ${
              feedback.type === "success"
                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                : "border-destructive/40 bg-destructive/10 text-destructive"
            }`}
          >
            {feedback.text}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            required
            placeholder="Your Name *"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
          />
          <Input
            required
            type="email"
            placeholder="Email (not published) *"
            value={authorEmail}
            onChange={(e) => setAuthorEmail(e.target.value)}
          />
        </div>

        <textarea
          required
          rows={3}
          minLength={5}
          maxLength={2000}
          placeholder="Share a constructive comment..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full rounded-sm border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring"
        />

        <Button type="submit" disabled={submitting} size="sm">
          {submitting ? "Submitting..." : "Post Comment"}
        </Button>
      </form>

      {initialComments.length === 0 ? (
        <p className="text-sm text-ink-muted">
          No approved comments yet. Be the first to share your perspective.
        </p>
      ) : (
        <ul className="divide-y divide-rule-hairline">
          {initialComments.map((comment) => (
            <li key={comment.id} className="py-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-foreground">
                  {comment.authorName}
                </span>
                <time dateTime={comment.createdAt} className="text-ink-muted">
                  {formatEditorialDate(comment.createdAt, "en")}
                </time>
              </div>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
                {comment.body}
              </p>

              {comment.adminReply ? (
                <div className="mt-3 ml-4 rounded-sm border-l-2 border-brand-crimson bg-surface-paper px-4 py-3 sm:ml-6">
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
                    </span>
                    <time
                      dateTime={comment.adminReply.repliedAt}
                      className="text-ink-muted"
                    >
                      {formatEditorialDate(comment.adminReply.repliedAt, "en")}
                    </time>
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
                    {comment.adminReply.body}
                  </p>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
