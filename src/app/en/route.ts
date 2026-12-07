import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { LANGUAGE_COOKIE_NAME } from "@/lib/i18n/server-language";

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  cookieStore.set(LANGUAGE_COOKIE_NAME, "en", {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return NextResponse.redirect(new URL("/", request.url));
}
