import type { NextRequest } from "next/server";
import { searchPublicNews } from "@/features/search/services/search.service";
import { checkRateLimit, getClientIp } from "@/server/utils/rate-limit";
import { RateLimitError } from "@/server/utils/errors";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    const rate = await checkRateLimit(`search:${clientIp}`, 60, 60 * 1000);
    if (!rate.allowed) {
      throw new RateLimitError("Too many search requests. Please slow down.");
    }

    const sp = request.nextUrl.searchParams;
    const data = await searchPublicNews({
      q: sp.get("q") ?? undefined,
      category: sp.get("category") ?? undefined,
      language: sp.get("language") ?? undefined,
      sort: sp.get("sort") ?? undefined,
      page: sp.get("page") ?? undefined,
      limit: sp.get("limit") ?? undefined,
    });

    return ok({
      query: data.query,
      items: data.results.items,
      pagination: data.results.pagination,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
