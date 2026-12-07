import { z } from "zod";
import { ARTICLE_STATUSES } from "@/constants";
import { isSafeHttpUrl } from "@/lib/url";

const imageSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1)
    .refine((val) => isSafeHttpUrl(val, { allowRelative: true }), {
      message: "Image URL must be a relative path or http(s) URL",
    }),
  alt: z.string().trim().max(300).default(""),
  caption: z.string().trim().max(500).optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

const tiptapContentSchema = z
  .object({
    type: z.literal("doc"),
    content: z.array(z.record(z.string(), z.unknown())).default([]),
  })
  .passthrough();

export const createArticleSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(240),
  slug: z.string().trim().max(200).optional(),
  subtitle: z.string().trim().max(400).optional(),
  excerpt: z.string().trim().max(600).optional(),
  content: tiptapContentSchema.default({ type: "doc", content: [] }),
  featuredImage: imageSchema.nullable().optional(),
  category: z.string().trim().min(1, "Category is required"),
  subcategory: z.string().trim().nullable().optional(),
  tags: z.array(z.string().trim()).default([]),
  author: z.string().trim().min(1, "Author is required"),
  featured: z.boolean().default(false),
  breakingNews: z.boolean().default(false),
  isOpinion: z.boolean().default(false),
  isVideo: z.boolean().default(false),
  videoUrl: z
    .string()
    .trim()
    .max(500)
    .refine((val) => val === "" || isSafeHttpUrl(val), {
      message: "Video URL must be a valid http(s) URL",
    })
    .optional(),
  videoDuration: z.string().trim().max(20).optional(),
  language: z.enum(["ne", "en"]).default("ne"),
  translationGroupId: z.string().trim().max(100).optional(),
  seo: z
    .object({
      title: z.string().trim().max(160).optional(),
      description: z.string().trim().max(320).optional(),
      keywords: z.array(z.string().trim()).optional(),
    })
    .optional(),
});

export const updateArticleSchema = createArticleSchema.partial();

export const articleTransitionSchema = z.object({
  action: z.enum([
    "submit_review",
    "approve",
    "request_changes",
    "publish",
    "schedule",
    "unpublish",
    "archive",
  ]),
  scheduledAt: z.string().datetime().optional(),
  note: z.string().trim().max(400).optional(),
});

export const articleListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.enum(["all", ...ARTICLE_STATUSES]).default("all"),
  category: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(15),
});

export type CreateArticleInput = z.infer<typeof createArticleSchema>;
export type UpdateArticleInput = z.infer<typeof updateArticleSchema>;
export type ArticleTransitionInput = z.infer<typeof articleTransitionSchema>;
