import type { NextRequest } from "next/server";
import { createMediaFromUpload } from "@/features/media/services/media.service";
import { requireSession } from "@/server/auth/guards";
import { AppError, RateLimitError } from "@/server/utils/errors";
import { checkRateLimit } from "@/server/utils/rate-limit";
import { created, handleApiError } from "@/server/utils/api-response";

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession("media:upload");

    const rate = await checkRateLimit(`upload:${session.userId}`, 30, 60 * 1000);
    if (!rate.allowed) {
      throw new RateLimitError("Upload rate limit exceeded. Please wait a minute.");
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new AppError("Image file is required", 400, "MISSING_FILE");
    }

    const alt = formData.get("alt");
    const caption = formData.get("caption");
    const folder = formData.get("folder");

    const media = await createMediaFromUpload(
      file,
      {
        alt: typeof alt === "string" ? alt.trim() : undefined,
        caption: typeof caption === "string" ? caption.trim() : undefined,
        folder: typeof folder === "string" ? folder.trim() : undefined,
      },
      session
    );

    return created({ media }, "Media uploaded");
  } catch (error) {
    return handleApiError(error);
  }
}
