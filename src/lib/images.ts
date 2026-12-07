import { isSafeHttpUrl } from "@/lib/url";

export function isValidImageSrc(url?: string | null): url is string {
  return isSafeHttpUrl(url, { allowRelative: true });
}

export function isUnconfiguredExternalImage(url: string): boolean {
  if (url.startsWith("/")) return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname !== "res.cloudinary.com" &&
      !parsed.hostname.endsWith(".amazonaws.com") &&
      parsed.hostname !== "localhost"
    );
  } catch {
    return true;
  }
}
