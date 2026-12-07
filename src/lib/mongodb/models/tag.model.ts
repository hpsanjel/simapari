import "server-only";

import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ITag extends Document {
  name: string;
  slug: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const tagSchema = new Schema<ITag>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

export const TagModel: Model<ITag> =
  mongoose.models.Tag || mongoose.model<ITag>("Tag", tagSchema);
