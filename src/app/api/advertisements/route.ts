import type { NextRequest } from "next/server";
import { advertisementBodySchema } from "@/features/advertisements/validators/ad.validator";
import {
  createAdvertisement,
  listAdvertisements,
} from "@/features/advertisements/services/admin-modules.service";
import { requireSession } from "@/server/auth/guards";
import { created, handleApiError, ok } from "@/server/utils/api-response";

export async function GET() {
  try {
    await requireSession("ads:manage");
    const advertisements = await listAdvertisements();
    return ok({ advertisements });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireSession("ads:manage");
    const body = await request.json();
    const input = advertisementBodySchema.parse(body);
    const advertisement = await createAdvertisement(input);
    return created({ advertisement }, "Advertisement created");
  } catch (error) {
    return handleApiError(error);
  }
}
