import type { NextRequest } from "next/server";
import { updateAdvertisementSchema } from "@/features/advertisements/validators/ad.validator";
import {
  deleteAdvertisement,
  updateAdvertisement,
} from "@/features/advertisements/services/admin-modules.service";
import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function PATCH(
  request: NextRequest,
  context: RouteContext<"/api/advertisements/[id]">
) {
  try {
    await requireSession("ads:manage");
    const { id } = await context.params;
    const body = await request.json();
    const input = updateAdvertisementSchema.parse(body);
    const advertisement = await updateAdvertisement(id, input);
    return ok({ advertisement }, "Advertisement updated");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/advertisements/[id]">
) {
  try {
    await requireSession("ads:manage");
    const { id } = await context.params;
    await deleteAdvertisement(id);
    return ok({ deleted: true }, "Advertisement deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
