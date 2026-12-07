import type { NextRequest } from "next/server";
import {
  listApprovedCommentsForArticle,
  submitPublicComment,
} from "@/features/comments/services/public-comment.service";
import { submitCommentSchema } from "@/features/comments/validators/comment.validator";
import { checkRateLimit, getClientIp } from "@/server/utils/rate-limit";
import { RateLimitError } from "@/server/utils/errors";
import { created, handleApiError, ok } from "@/server/utils/api-response";

export async function GET(
  _request: NextRequest,
  context: RouteContext<"/api/articles/[id]/comments">
) {
  try {
    const { id } = await context.params;
    const comments = await listApprovedCommentsForArticle(id);
    return ok({ comments });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  request: NextRequest,
  context: RouteContext<"/api/articles/[id]/comments">
) {
  try {
    const { id } = await context.params;
    const clientIp = getClientIp(request);
    const rate = await checkRateLimit(`comment:${clientIp}:${id}`, 5, 5 * 60 * 1000);
    if (!rate.allowed) {
      throw new RateLimitError(
        "You have posted several comments recently. Please wait a few minutes."
      );
    }

    const body = await request.json();
    const input = submitCommentSchema.parse(body);
    const result = await submitPublicComment(id, input);

    return created(
      result,
      "Your comment has been submitted and will appear once approved by an editor."
    );
  } catch (error) {
    return handleApiError(error);
  }
}
