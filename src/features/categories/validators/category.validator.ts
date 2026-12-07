import { z } from "zod";

export const categoryBodySchema = z.object({
  name: z.string().trim().min(2).max(80),
  nameNe: z.string().trim().max(80).optional(),
  slug: z.string().trim().max(100).optional(),
  description: z.string().trim().max(300).optional(),
  parent: z.string().trim().nullable().optional(),
  accentColor: z.string().trim().max(30).optional(),
  order: z.coerce.number().int().min(0).default(0),
  showInNav: z.boolean().default(true),
  isActive: z.boolean().default(true),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
});

export const updateCategorySchema = categoryBodySchema.partial();

export const tagBodySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().max(80).optional(),
  description: z.string().trim().max(240).optional(),
});
