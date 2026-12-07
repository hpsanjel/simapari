import type { NextRequest } from "next/server";
import { createUserSchema } from "@/features/users/validators/user.validator";
import {
  createAdminUser,
  listAllUsers,
} from "@/features/users/services/user.service";
import { requireSession } from "@/server/auth/guards";
import { created, handleApiError, ok } from "@/server/utils/api-response";

export async function GET() {
  try {
    await requireSession("users:manage");
    const users = await listAllUsers();
    return ok({ users });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession("users:manage");
    const body = await request.json();
    const input = createUserSchema.parse(body);
    const user = await createAdminUser(input, session);
    return created({ user }, "User created");
  } catch (error) {
    return handleApiError(error);
  }
}
