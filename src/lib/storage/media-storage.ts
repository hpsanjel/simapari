import "server-only";

import crypto from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { AppError } from "@/server/utils/errors";
import type { MediaStorageProvider } from "@/lib/mongodb/models";
import {
  createCloudinarySignature,
  resolveUploadFolder,
} from "@/lib/storage/cloudinary-folder";
import { matchesImageMagicBytes } from "@/lib/storage/image-magic";

export const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export interface UploadedFileResult {
  url: string;
  thumbnailUrl?: string;
  storageProvider: MediaStorageProvider;
  storageKey: string;
  folder: string;
  width?: number;
  height?: number;
  sizeBytes: number;
  mimeType: string;
  filename: string;
}

function getExtensionFromMime(mimeType: string): string {
  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/avif":
      return "avif";
    case "image/gif":
      return "gif";
    default:
      return "bin";
  }
}

export async function uploadMediaFile(
  file: File,
  options?: { folder?: string }
): Promise<UploadedFileResult> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new AppError(
      "Unsupported file type. Allowed formats: JPEG, PNG, WebP, AVIF, GIF.",
      400,
      "INVALID_FILE_TYPE"
    );
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new AppError(
      "File size must be between 1 byte and 5 MB.",
      400,
      "FILE_TOO_LARGE"
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesImageMagicBytes(buffer, file.type)) {
    throw new AppError(
      "File contents do not match the declared image format.",
      400,
      "INVALID_FILE_SIGNATURE"
    );
  }

  const targetFolder = resolveUploadFolder(options?.folder);

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = createCloudinarySignature(
      { folder: targetFolder, timestamp },
      apiSecret
    );

    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("folder", targetFolder);
    formData.append("signature", signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: formData }
    );

    if (!response.ok) {
      throw new AppError("Cloud media upload failed", 502, "STORAGE_UPLOAD_FAILED");
    }

    const result = (await response.json()) as {
      secure_url: string;
      public_id: string;
      width?: number;
      height?: number;
    };

    const thumbnailUrl = result.secure_url.includes("/upload/")
      ? result.secure_url.replace("/upload/", "/upload/c_fill,w_640,h_420,q_auto,f_auto/")
      : result.secure_url;

    return {
      url: result.secure_url,
      thumbnailUrl,
      storageProvider: "cloudinary",
      storageKey: result.public_id,
      folder: targetFolder,
      width: result.width,
      height: result.height,
      sizeBytes: file.size,
      mimeType: file.type,
      filename: file.name,
    };
  }

  if (process.env.NODE_ENV === "production") {
    throw new AppError(
      "Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are required in production.",
      500,
      "STORAGE_NOT_CONFIGURED"
    );
  }

  const ext = getExtensionFromMime(file.type);
  const fileName = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const relativeKey = `${targetFolder}/${fileName}`;
  const uploadsDir = path.resolve(process.cwd(), "public", "uploads", targetFolder);
  await mkdir(uploadsDir, { recursive: true });

  await writeFile(path.join(uploadsDir, fileName), buffer);

  const localUrl = `/uploads/${relativeKey}`;
  return {
    url: localUrl,
    thumbnailUrl: localUrl,
    storageProvider: "local",
    storageKey: relativeKey,
    folder: targetFolder,
    sizeBytes: file.size,
    mimeType: file.type,
    filename: file.name,
  };
}

export async function deleteStoredMedia(
  provider: MediaStorageProvider,
  storageKey: string
): Promise<void> {
  if (provider === "local") {
    const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
    const resolvedPath = path.resolve(uploadsRoot, storageKey);
    if (!resolvedPath.startsWith(uploadsRoot + path.sep)) {
      return;
    }
    await unlink(resolvedPath).catch(() => undefined);
    return;
  }

  if (provider === "cloudinary") {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) return;

    const timestamp = Math.floor(Date.now() / 1000);
    const signature = createCloudinarySignature(
      { public_id: storageKey, timestamp },
      apiSecret
    );

    const formData = new FormData();
    formData.append("public_id", storageKey);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("signature", signature);

    await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
      method: "POST",
      body: formData,
    }).catch(() => undefined);
  }
}
