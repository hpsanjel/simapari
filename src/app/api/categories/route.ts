import type { NextRequest } from "next/server";
import { categoryBodySchema } from "@/features/categories/validators/category.validator";
import {
  createCategory,
  listAllCategories,
} from "@/features/categories/services/admin-category.service";
import { requireSession } from "@/server/auth/guards";
import { created, handleApiError, ok } from "@/server/utils/api-response";

export async function GET() {
  try {
    await requireSession();
    const categories = await listAllCategories();
    return ok({ categories });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireSession("categories:manage");
    const body = await request.json();
    const input = categoryBodySchema.parse(body);
    const category = await createCategory(input);
    return created({ category }, "Category created");
  } catch (error) {
    return handleApiError(error);
  }
}
