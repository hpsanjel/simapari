import "server-only";

import { cookies } from "next/headers";
import { DEFAULT_LANGUAGE } from "@/constants";
import type { SupportedLanguage } from "@/types";

export const LANGUAGE_COOKIE_NAME = "simapari_lang";

export async function getPreferredLanguage(): Promise<SupportedLanguage> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(LANGUAGE_COOKIE_NAME)?.value;
    if (raw === "ne" || raw === "en") {
      return raw;
    }
  } catch {
    // Fallback to default during static prerendering
  }
  return DEFAULT_LANGUAGE;
}
