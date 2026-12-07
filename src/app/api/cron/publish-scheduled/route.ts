import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { promoteDueScheduledArticles } from "@/features/articles/repositories/public-article.repository";
import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

async function runScheduledPublish(request: NextRequest) {
  try {
    const cronSecret = process.env.CRON_SECRET;
    const authHeader = request.headers.get("authorization");
    const hasValidCronSecret =
      Boolean(cronSecret) && authHeader === `Bearer ${cronSecret}`;

    if (!hasValidCronSecret) {
      await requireSession("articles:publish");
    }

    const promotedCount = await promoteDueScheduledArticles();
    if (promotedCount > 0) {
      revalidatePath("/", "layout");
    }

    return ok({ promotedCount });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(request: NextRequest) {
  return runScheduledPublish(request);
}

export async function POST(request: NextRequest) {
  return runScheduledPublish(request);
}
