import type { NextRequest } from "next/server";
import { z } from "zod";
import { recordArticleView } from "@/features/articles/services/public-article.service";
import { checkRateLimit, getClientIp } from "@/server/utils/rate-limit";
import { AppError, RateLimitError } from "@/server/utils/errors";
import { handleApiError, ok } from "@/server/utils/api-response";
import { normalizeLookupSlug } from "@/server/utils/slug";

const slugSchema = z.string().trim().min(1).max(200);

export async function POST(
  request: NextRequest,
  context: RouteContext<"/api/articles/[id]/view">
) {
  try {
    const { id } = await context.params;
    const parsed = slugSchema.safeParse(normalizeLookupSlug(id));

    if (!parsed.success) {
      throw new AppError("Invalid article identifier", 400, "INVALID_SLUG");
    }

    const clientIp = getClientIp(request);
    const [perArticleRate, globalRate] = await Promise.all([
      checkRateLimit(`view:${clientIp}:${parsed.data}`, 1, 5 * 60 * 1000),
      checkRateLimit(`view-global:${clientIp}`, 60, 60 * 1000),
    ]);

    if (!perArticleRate.allowed || !globalRate.allowed) {
      throw new RateLimitError("View already recorded recently");
    }

    const updated = await recordArticleView(parsed.data);
    return ok({ tracked: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
