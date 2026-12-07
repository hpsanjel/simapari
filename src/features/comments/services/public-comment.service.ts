import "server-only";

import { connectToDatabase } from "@/lib/mongodb/connection";
import { ArticleModel, CommentModel } from "@/lib/mongodb/models";
import { NotFoundError } from "@/server/utils/errors";
import type { SubmitCommentInput } from "@/features/comments/validators/comment.validator";

export interface PublicCommentItem {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export async function listApprovedCommentsForArticle(
  articleId: string
): Promise<PublicCommentItem[]> {
  await connectToDatabase();

  const docs = await CommentModel.find({
    article: articleId,
    status: "approved",
  })
    .select("authorName body createdAt")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean<{ _id: { toString(): string }; authorName: string; body: string; createdAt: Date }[]>();

  return docs.map((d) => ({
    id: d._id.toString(),
    authorName: d.authorName,
    body: d.body,
    createdAt: d.createdAt.toISOString(),
  }));
}

export async function submitPublicComment(
  articleIdOrSlug: string,
  input: SubmitCommentInput
): Promise<{ id: string; status: "pending" }> {
  await connectToDatabase();

  const isObjectId = /^[0-9a-fA-F]{24}$/.test(articleIdOrSlug);
  const article = await ArticleModel.findOne({
    ...(isObjectId ? { _id: articleIdOrSlug } : { slug: articleIdOrSlug }),
    status: "published",
  })
    .select("_id")
    .lean<{ _id: { toString(): string } } | null>();

  if (!article) {
    throw new NotFoundError("Published article not found");
  }

  const created = await CommentModel.create({
    article: article._id.toString(),
    authorName: input.authorName,
    authorEmail: input.authorEmail.toLowerCase(),
    body: input.body,
    status: "pending",
  });

  return {
    id: created._id.toString(),
    status: "pending",
  };
}
