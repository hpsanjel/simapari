import { clearSessionCookie } from "@/server/auth/session";
import { handleApiError, ok } from "@/server/utils/api-response";

export async function POST() {
  try {
    await clearSessionCookie();
    return ok({ loggedOut: true }, "Signed out");
  } catch (error) {
    return handleApiError(error);
  }
}
