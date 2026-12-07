import type { NextRequest } from "next/server";
import { settingsBodySchema } from "@/features/advertisements/validators/ad.validator";
import {
  getSiteSettings,
  updateSiteSettings,
} from "@/features/advertisements/services/admin-modules.service";
import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function GET() {
  try {
    await requireSession("settings:manage");
    const settings = await getSiteSettings();
    return ok({ settings });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireSession("settings:manage");
    const body = await request.json();
    const input = settingsBodySchema.parse(body);
    const settings = await updateSiteSettings({
      ...input,
      socialLinks: input.socialLinks ?? {},
    });
    return ok({ settings }, "Settings saved");
  } catch (error) {
    return handleApiError(error);
  }
}
