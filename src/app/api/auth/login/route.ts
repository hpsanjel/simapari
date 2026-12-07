import type { NextRequest } from "next/server";
import { loginSchema } from "@/features/users/validators/user.validator";
import { authenticateUser } from "@/features/users/services/user.service";
import { setSessionCookie } from "@/server/auth/session";
import { checkRateLimit, getClientIp } from "@/server/utils/rate-limit";
import { RateLimitError } from "@/server/utils/errors";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    const rate = await checkRateLimit(`login:${clientIp}`, 10, 60 * 1000);
    if (!rate.allowed) {
      throw new RateLimitError("Too many login attempts. Please wait a minute.");
    }

    const body = await request.json();
    const input = loginSchema.parse(body);

    const { session, token } = await authenticateUser(input.email, input.password);
    await setSessionCookie(token);

    return ok({ user: session }, "Signed in successfully");
  } catch (error) {
    return handleApiError(error);
  }
}
