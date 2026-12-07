import { z } from "zod";

export const submitCommentSchema = z.object({
  authorName: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80),
  authorEmail: z.string().trim().email("Please enter a valid email address"),
  body: z
    .string()
    .trim()
    .min(5, "Comment must be at least 5 characters")
    .max(2000, "Comment cannot exceed 2000 characters"),
});

export type SubmitCommentInput = z.infer<typeof submitCommentSchema>;
