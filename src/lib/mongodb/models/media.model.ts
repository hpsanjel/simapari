import "server-only";

import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export type MediaStorageProvider = "local" | "cloudinary" | "s3";

export interface IMedia extends Document {
  filename: string;
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  alt: string;
  caption?: string;
  storageProvider: MediaStorageProvider;
  storageKey: string;
  folder?: string;
  uploadedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const mediaSchema = new Schema<IMedia>(
  {
    filename: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String, trim: true },
    mimeType: { type: String, required: true, trim: true },
    sizeBytes: { type: Number, required: true, min: 0 },
    width: { type: Number },
    height: { type: Number },
    alt: { type: String, default: "", trim: true },
    caption: { type: String, trim: true },
    storageProvider: {
      type: String,
      enum: ["local", "cloudinary", "s3"],
      default: "local",
    },
    storageKey: { type: String, required: true, trim: true },
    folder: { type: String, default: "simapari/media", trim: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

mediaSchema.index({ createdAt: -1 });
mediaSchema.index({ uploadedBy: 1 });

export const MediaModel: Model<IMedia> =
  mongoose.models.Media || mongoose.model<IMedia>("Media", mediaSchema);
