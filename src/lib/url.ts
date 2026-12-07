export function isSafeHttpUrl(
  url?: string | null,
  options?: { allowRelative?: boolean }
): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (options?.allowRelative && trimmed.startsWith("/")) {
    return !trimmed.startsWith("//");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getSafeHref(
  url: string | undefined,
  fallback: string,
  options?: { allowRelative?: boolean }
): string {
  return isSafeHttpUrl(url, options) ? url.trim() : fallback;
}
