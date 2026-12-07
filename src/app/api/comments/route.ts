import { listComments } from "@/features/advertisements/services/admin-modules.service";
import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function GET() {
  try {
    await requireSession("comments:moderate");
    const comments = await listComments();
    return ok({ comments });
  } catch (error) {
    return handleApiError(error);
  }
}
