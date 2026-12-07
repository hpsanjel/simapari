import type { NextRequest } from "next/server";
import { updateCategorySchema } from "@/features/categories/validators/category.validator";
import {
  deleteCategory,
  updateCategory,
} from "@/features/categories/services/admin-category.service";
import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function PATCH(
  request: NextRequest,
  context: RouteContext<"/api/categories/[id]">
) {
  try {
    await requireSession("categories:manage");
    const { id } = await context.params;
    const body = await request.json();
    const input = updateCategorySchema.parse(body);
    const category = await updateCategory(id, input);
    return ok({ category }, "Category updated");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/categories/[id]">
) {
  try {
    await requireSession("categories:manage");
    const { id } = await context.params;
    await deleteCategory(id);
    return ok({ deleted: true }, "Category deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
