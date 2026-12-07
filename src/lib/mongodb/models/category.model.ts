import "server-only";

import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface ICategory extends Document {
  name: string;
  nameNe?: string;
  slug: string;
  description?: string;
  parent?: Types.ObjectId | null;
  accentColor?: string;
  order: number;
  showInNav: boolean;
  isActive: boolean;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    nameNe: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    description: { type: String, trim: true },
    parent: { type: Schema.Types.ObjectId, ref: "Category", default: null },
    accentColor: { type: String, trim: true },
    order: { type: Number, default: 0 },
    showInNav: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    seoTitle: { type: String, trim: true },
    seoDescription: { type: String, trim: true },
  },
  { timestamps: true }
);

categorySchema.index({ isActive: 1, showInNav: 1, order: 1 });
categorySchema.index({ parent: 1 });

export const CategoryModel: Model<ICategory> =
  mongoose.models.Category ||
  mongoose.model<ICategory>("Category", categorySchema);
