import type { NextRequest } from "next/server";
import { updateUserSchema } from "@/features/users/validators/user.validator";
import { updateAdminUser } from "@/features/users/services/user.service";
import { requireSession } from "@/server/auth/guards";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function PATCH(
  request: NextRequest,
  context: RouteContext<"/api/users/[id]">
) {
  try {
    const session = await requireSession("users:manage");
    const { id } = await context.params;
    const body = await request.json();
    const input = updateUserSchema.parse(body);
    const user = await updateAdminUser(id, input, session);
    return ok({ user }, "User updated");
  } catch (error) {
    return handleApiError(error);
  }
}
