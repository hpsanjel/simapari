import "server-only";

import { connectToDatabase } from "@/lib/mongodb/connection";
import { MediaModel } from "@/lib/mongodb/models";
import { deleteStoredMedia, uploadMediaFile } from "@/lib/storage/media-storage";
import { NotFoundError } from "@/server/utils/errors";
import type { SessionPayload } from "@/server/auth/session";

export interface MediaLibraryItem {
  id: string;
  filename: string;
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  sizeBytes: number;
  alt: string;
  caption?: string;
  storageProvider: string;
  folder: string;
  createdAt: string;
}

interface MediaLean {
  _id: { toString(): string };
  filename: string;
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  sizeBytes: number;
  alt: string;
  caption?: string;
  storageProvider: "local" | "cloudinary" | "s3";
  storageKey: string;
  folder?: string;
  createdAt: Date;
}

function mapMedia(doc: MediaLean): MediaLibraryItem {
  return {
    id: doc._id.toString(),
    filename: doc.filename,
    url: doc.url,
    thumbnailUrl: doc.thumbnailUrl,
    mimeType: doc.mimeType,
    sizeBytes: doc.sizeBytes,
    alt: doc.alt,
    caption: doc.caption,
    storageProvider: doc.storageProvider,
    folder: doc.folder ?? "simapari/media",
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function listMediaLibrary(limit = 48): Promise<MediaLibraryItem[]> {
  await connectToDatabase();
  const docs = await MediaModel.find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean<MediaLean[]>();
  return docs.map(mapMedia);
}

export async function createMediaFromUpload(
  file: File,
  metadata: { alt?: string; caption?: string; folder?: string },
  session: SessionPayload
): Promise<MediaLibraryItem> {
  await connectToDatabase();
  const uploaded = await uploadMediaFile(file, { folder: metadata.folder });

  const created = await MediaModel.create({
    filename: uploaded.filename,
    url: uploaded.url,
    thumbnailUrl: uploaded.thumbnailUrl,
    mimeType: uploaded.mimeType,
    sizeBytes: uploaded.sizeBytes,
    width: uploaded.width,
    height: uploaded.height,
    alt: metadata.alt || uploaded.filename,
    caption: metadata.caption,
    storageProvider: uploaded.storageProvider,
    storageKey: uploaded.storageKey,
    folder: uploaded.folder,
    uploadedBy: session.userId,
  });

  return mapMedia(created.toObject() as unknown as MediaLean);
}

export async function deleteMediaItem(id: string): Promise<void> {
  await connectToDatabase();
  const doc = await MediaModel.findById(id).lean<MediaLean | null>();
  if (!doc) {
    throw new NotFoundError("Media asset not found");
  }

  await deleteStoredMedia(doc.storageProvider, doc.storageKey);
  await MediaModel.deleteOne({ _id: id });
}
