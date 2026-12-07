import type { NextRequest } from "next/server";
import { commentModerationSchema } from "@/features/advertisements/validators/ad.validator";
import {
  deleteComment,
  moderateComment,
} from "@/features/advertisements/services/admin-modules.service";
import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function PATCH(
  request: NextRequest,
  context: RouteContext<"/api/comments/[id]">
) {
  try {
    const session = await requireSession("comments:moderate");
    const { id } = await context.params;
    const body = await request.json();
    const input = commentModerationSchema.parse(body);
    await moderateComment(id, input.status, session);
    return ok({ updated: true }, "Comment updated");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/comments/[id]">
) {
  try {
    await requireSession("comments:moderate");
    const { id } = await context.params;
    await deleteComment(id);
    return ok({ deleted: true }, "Comment deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
