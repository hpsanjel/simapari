import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function GET() {
  try {
    const session = await requireSession();
    return ok({ user: session });
  } catch (error) {
    return handleApiError(error);
  }
}
