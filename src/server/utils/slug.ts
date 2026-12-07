export function createSlug(input: string, fallbackPrefix = "story"): string {
  const normalized = input
    .normalize("NFC")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (normalized.length > 0) {
    return normalized.slice(0, 140);
  }

  const suffix = Math.random().toString(36).slice(2, 8);
  return `${fallbackPrefix}-${suffix}`;
}

/**
 * Decodes percent-encoded route params and applies NFC + lowercase normalization
 * so Unicode (e.g. Devanagari) slugs match stored MongoDB slugs consistently.
 */
export function normalizeLookupSlug(rawSlug: string): string {
  let decoded = rawSlug;
  try {
    decoded = decodeURIComponent(rawSlug);
  } catch {
    decoded = rawSlug;
  }
  return decoded.normalize("NFC").trim().toLowerCase();
}
