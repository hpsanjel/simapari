import { z } from "zod";

export const authorBodySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(140).optional(),
  roleTitle: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(800).optional(),
  avatarUrl: z.string().trim().max(500).optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export const updateAuthorSchema = authorBodySchema.partial();
