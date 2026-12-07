import "server-only";

import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { ArticleStatus, SupportedLanguage } from "@/types";

export interface ArticleImageField {
  url: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

export interface ArticleSeoField {
  title?: string;
  description?: string;
  keywords?: string[];
}

export interface IArticle extends Document {
  title: string;
  slug: string;
  subtitle?: string;
  excerpt?: string;
  content: Record<string, unknown>;
  featuredImage?: ArticleImageField;
  galleryImages?: ArticleImageField[];
  category: Types.ObjectId;
  subcategory?: Types.ObjectId | null;
  tags: Types.ObjectId[];
  author: Types.ObjectId;
  status: ArticleStatus;
  featured: boolean;
  breakingNews: boolean;
  isOpinion: boolean;
  isVideo: boolean;
  videoUrl?: string;
  videoDuration?: string;
  seo?: ArticleSeoField;
  publishedAt?: Date | null;
  scheduledAt?: Date | null;
  views: number;
  readingTimeMinutes: number;
  language: SupportedLanguage;
  translationGroupId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const imageSubSchema = new Schema<ArticleImageField>(
  {
    url: { type: String, required: true, trim: true },
    alt: { type: String, default: "", trim: true },
    caption: { type: String, trim: true },
    width: { type: Number },
    height: { type: Number },
  },
  { _id: false }
);

const articleSchema = new Schema<IArticle>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    subtitle: { type: String, trim: true },
    excerpt: { type: String, trim: true },
    content: { type: Schema.Types.Mixed, required: true, default: { type: "doc", content: [] } },
    featuredImage: { type: imageSubSchema, default: undefined },
    galleryImages: { type: [imageSubSchema], default: [] },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    subcategory: { type: Schema.Types.ObjectId, ref: "Category", default: null },
    tags: [{ type: Schema.Types.ObjectId, ref: "Tag" }],
    author: { type: Schema.Types.ObjectId, ref: "Author", required: true },
    status: {
      type: String,
      enum: ["draft", "review", "approved", "scheduled", "published", "archived"],
      default: "draft",
      required: true,
    },
    featured: { type: Boolean, default: false },
    breakingNews: { type: Boolean, default: false },
    isOpinion: { type: Boolean, default: false },
    isVideo: { type: Boolean, default: false },
    videoUrl: { type: String, trim: true },
    videoDuration: { type: String, trim: true },
    seo: {
      title: { type: String, trim: true },
      description: { type: String, trim: true },
      keywords: [{ type: String, trim: true }],
    },
    publishedAt: { type: Date, default: null },
    scheduledAt: { type: Date, default: null },
    views: { type: Number, default: 0, min: 0 },
    readingTimeMinutes: { type: Number, default: 3, min: 1 },
    language: { type: String, enum: ["ne", "en"], default: "ne", required: true },
    translationGroupId: { type: String, trim: true },
  },
  { timestamps: true }
);

articleSchema.index({ status: 1, publishedAt: -1 });
articleSchema.index({ category: 1, status: 1, publishedAt: -1 });
articleSchema.index({ author: 1, status: 1, publishedAt: -1 });
articleSchema.index({ tags: 1, status: 1, publishedAt: -1 });
articleSchema.index({ featured: 1, status: 1, publishedAt: -1 });
articleSchema.index({ breakingNews: 1, status: 1, publishedAt: -1 });
articleSchema.index({ isOpinion: 1, status: 1, publishedAt: -1 });
articleSchema.index({ isVideo: 1, status: 1, publishedAt: -1 });
articleSchema.index({ status: 1, views: -1 });
articleSchema.index({ translationGroupId: 1 });
articleSchema.index(
  { title: "text", subtitle: "text", excerpt: "text" },
  { default_language: "none" }
);

export const ArticleModel: Model<IArticle> =
  mongoose.models.Article || mongoose.model<IArticle>("Article", articleSchema);
