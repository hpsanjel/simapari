import { listMediaLibrary } from "@/features/media/services/media.service";
import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function GET() {
  try {
    await requireSession();
    const items = await listMediaLibrary();
    return ok({ items });
  } catch (error) {
    return handleApiError(error);
  }
}
