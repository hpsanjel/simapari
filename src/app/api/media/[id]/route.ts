import type { NextRequest } from "next/server";
import { deleteMediaItem } from "@/features/media/services/media.service";
import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/media/[id]">
) {
  try {
    await requireSession("media:delete");
    const { id } = await context.params;
    await deleteMediaItem(id);
    return ok({ deleted: true }, "Media deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
