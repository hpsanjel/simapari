import { z } from "zod";

const roleEnum = z.enum([
  "SUPER_ADMIN",
  "ADMIN",
  "EDITOR",
  "JOURNALIST",
  "CONTRIBUTOR",
]);

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  role: roleEnum,
  isActive: z.boolean().default(true),
  authorProfile: z.string().trim().nullable().optional(),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  password: z.string().min(8).max(100).optional(),
  role: roleEnum.optional(),
  isActive: z.boolean().optional(),
  authorProfile: z.string().trim().nullable().optional(),
});
