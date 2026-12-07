import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { LANGUAGE_COOKIE_NAME } from "@/lib/i18n/server-language";
import { handleApiError, ok } from "@/server/utils/api-response";

const langSchema = z.object({
  language: z.enum(["ne", "en"]),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = langSchema.parse(body);

    const cookieStore = await cookies();
    cookieStore.set(LANGUAGE_COOKIE_NAME, input.language, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });

    return ok({ language: input.language });
  } catch (error) {
    return handleApiError(error);
  }
}
