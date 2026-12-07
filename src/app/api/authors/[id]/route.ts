import type { NextRequest } from "next/server";
import { updateAuthorSchema } from "@/features/authors/validators/author.validator";
import {
  deleteAuthor,
  updateAuthor,
} from "@/features/authors/services/admin-author.service";
import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function PATCH(
  request: NextRequest,
  context: RouteContext<"/api/authors/[id]">
) {
  try {
    await requireSession("authors:manage");
    const { id } = await context.params;
    const body = await request.json();
    const input = updateAuthorSchema.parse(body);
    const author = await updateAuthor(id, input);
    return ok({ author }, "Author updated");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/authors/[id]">
) {
  try {
    await requireSession("authors:manage");
    const { id } = await context.params;
    await deleteAuthor(id);
    return ok({ deleted: true }, "Author deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
