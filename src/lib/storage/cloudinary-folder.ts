import crypto from "node:crypto";

const DEFAULT_CLOUDINARY_ROOT = "simapari";

function sanitizeSegment(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getCloudinaryRootFolder(
  envRoot = process.env.CLOUDINARY_ROOT_FOLDER
): string {
  const sanitized = envRoot ? sanitizeSegment(envRoot) : "";
  return sanitized || DEFAULT_CLOUDINARY_ROOT;
}

/**
 * Resolves a safe, isolated Cloudinary folder path under the Simapari root
 * namespace so assets never collide with other sites sharing the same cloud ID.
 */
export function resolveUploadFolder(
  concern?: string,
  envRoot = process.env.CLOUDINARY_ROOT_FOLDER
): string {
  const root = getCloudinaryRootFolder(envRoot);
  if (!concern || !concern.trim()) {
    return `${root}/media`;
  }

  const segments = concern
    .split("/")
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && part !== "." && part !== "..")
    .map(sanitizeSegment)
    .filter((part) => part.length > 0)
    .slice(0, 3);

  if (segments.length === 0) {
    return `${root}/media`;
  }

  if (segments[0] === root) {
    return segments.join("/");
  }

  return `${root}/${segments.join("/")}`;
}

export function createCloudinarySignature(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const sortedBase = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(`${sortedBase}${apiSecret}`)
    .digest("hex");
}
