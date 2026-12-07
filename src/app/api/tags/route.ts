import type { NextRequest } from "next/server";
import { tagBodySchema } from "@/features/categories/validators/category.validator";
import {
  createTag,
  listAllTags,
} from "@/features/categories/services/admin-category.service";
import { requireSession } from "@/server/auth/guards";
import { created, handleApiError, ok } from "@/server/utils/api-response";

export async function GET() {
  try {
    await requireSession();
    const tags = await listAllTags();
    return ok({ tags });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireSession("articles:create");
    const body = await request.json();
    const input = tagBodySchema.parse(body);
    const tag = await createTag(input);
    return created({ tag }, "Tag created");
  } catch (error) {
    return handleApiError(error);
  }
}
