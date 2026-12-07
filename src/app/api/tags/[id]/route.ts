import type { NextRequest } from "next/server";
import { deleteTag } from "@/features/categories/services/admin-category.service";
import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/tags/[id]">
) {
  try {
    await requireSession("categories:manage");
    const { id } = await context.params;
    await deleteTag(id);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
