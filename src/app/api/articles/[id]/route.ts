import type { NextRequest } from "next/server";
import { updateArticleSchema } from "@/features/articles/validators/article.validator";
import {
  deleteAdminArticle,
  getAdminArticleById,
  updateAdminArticle,
} from "@/features/articles/services/admin-article.service";
import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function GET(
  _request: NextRequest,
  context: RouteContext<"/api/articles/[id]">
) {
  try {
    await requireSession();
    const { id } = await context.params;
    const article = await getAdminArticleById(id);
    return ok({ article });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext<"/api/articles/[id]">
) {
  try {
    const session = await requireSession();
    const { id } = await context.params;
    const body = await request.json();
    const input = updateArticleSchema.parse(body);
    const article = await updateAdminArticle(id, input, session);
    return ok({ article }, "Article updated");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/articles/[id]">
) {
  try {
    const session = await requireSession("articles:archive");
    const { id } = await context.params;
    await deleteAdminArticle(id, session);
    return ok({ deleted: true }, "Article deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
