import type { NextRequest } from "next/server";
import {
  articleListQuerySchema,
  createArticleSchema,
} from "@/features/articles/validators/article.validator";
import {
  createAdminArticle,
  listAdminArticles,
} from "@/features/articles/services/admin-article.service";
import { requireSession } from "@/server/auth/guards";
import { created, handleApiError, ok } from "@/server/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    await requireSession();
    const searchParams = Object.fromEntries(request.nextUrl.searchParams.entries());
    const query = articleListQuerySchema.parse(searchParams);
    const data = await listAdminArticles(query);
    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession("articles:create");
    const body = await request.json();
    const input = createArticleSchema.parse(body);
    const article = await createAdminArticle(input, session);
    return created({ article }, "Article saved as draft");
  } catch (error) {
    return handleApiError(error);
  }
}
