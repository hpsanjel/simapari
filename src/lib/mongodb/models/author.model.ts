import "server-only";

import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IAuthor extends Document {
  name: string;
  slug: string;
  roleTitle?: string;
  bio?: string;
  avatarUrl?: string;
  email?: string;
  socialLinks?: {
    x?: string;
    facebook?: string;
    linkedin?: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const authorSchema = new Schema<IAuthor>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    roleTitle: { type: String, trim: true },
    bio: { type: String, trim: true },
    avatarUrl: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    socialLinks: {
      x: { type: String, trim: true },
      facebook: { type: String, trim: true },
      linkedin: { type: String, trim: true },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

authorSchema.index({ isActive: 1, name: 1 });

export const AuthorModel: Model<IAuthor> =
  mongoose.models.Author || mongoose.model<IAuthor>("Author", authorSchema);
