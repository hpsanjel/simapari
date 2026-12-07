import type { NextRequest } from "next/server";
import { articleTransitionSchema } from "@/features/articles/validators/article.validator";
import { transitionArticleStatus } from "@/features/articles/services/admin-article.service";
import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function POST(
  request: NextRequest,
  context: RouteContext<"/api/articles/[id]/transition">
) {
  try {
    const session = await requireSession();
    const { id } = await context.params;
    const body = await request.json();
    const input = articleTransitionSchema.parse(body);
    const article = await transitionArticleStatus(id, input, session);
    return ok({ article }, "Article workflow status updated");
  } catch (error) {
    return handleApiError(error);
  }
}
