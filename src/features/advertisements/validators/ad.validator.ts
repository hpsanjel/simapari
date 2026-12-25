import { z } from "zod";
import { AD_PLACEMENT_SLOTS } from "@/constants/ads";
import { isSafeHttpUrl } from "@/lib/url";

const optionalSafeUrl = (allowRelative = false) =>
  z
    .string()
    .trim()
    .max(500)
    .refine((val) => val === "" || isSafeHttpUrl(val, { allowRelative }), {
      message: "Must be a valid http:// or https:// URL",
    })
    .optional();

const optionalNullableDate = z
  .union([z.string().trim(), z.date(), z.null()])
  .optional()
  .transform((val) => {
    if (val === undefined) return undefined;
    if (val === null || val === "") return null;
    const parsed = val instanceof Date ? val : new Date(val);
    return parsed;
  })
  .refine((val) => val === undefined || val === null || !Number.isNaN(val.getTime()), {
    message: "Invalid schedule date",
  });

const baseAdvertisementSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slot: z.enum(AD_PLACEMENT_SLOTS),
  imageUrl: optionalSafeUrl(true),
  mobileImageUrl: optionalSafeUrl(true),
  targetUrl: optionalSafeUrl(true),
  altText: z.string().trim().max(240).optional(),
  isActive: z.boolean().default(true),
  startsAt: optionalNullableDate,
  endsAt: optionalNullableDate,
});

const validateScheduleRange = (
  data: { startsAt?: Date | null; endsAt?: Date | null },
  ctx: z.RefinementCtx
) => {
  if (data.startsAt && data.endsAt && data.endsAt < data.startsAt) {
    ctx.addIssue({
      code: "custom",
      path: ["endsAt"],
      message: "End date must be on or after the start date",
    });
  }
};

export const advertisementBodySchema = baseAdvertisementSchema.superRefine(
  validateScheduleRange
);

export const updateAdvertisementSchema = baseAdvertisementSchema
  .partial()
  .superRefine(validateScheduleRange);

export const commentModerationSchema = z
  .object({
    status: z.enum(["pending", "approved", "rejected", "spam"]).optional(),
    replyBody: z
      .union([
        z
          .string()
          .trim()
          .min(1, "Reply cannot be empty")
          .max(2000, "Reply cannot exceed 2000 characters"),
        z.null(),
      ])
      .optional(),
  })
  .refine((data) => data.status !== undefined || data.replyBody !== undefined, {
    message: "Provide a status update or reply",
  });

export const settingsBodySchema = z.object({
  siteName: z.string().trim().min(2).max(100),
  siteTagline: z.string().trim().max(200),
  footerAbout: z.string().trim().max(600),
  contactEmail: z.string().trim().email(),
  breakingTickerEnabled: z.boolean(),
  socialLinks: z
    .object({
      facebook: optionalSafeUrl(false),
      x: optionalSafeUrl(false),
      youtube: optionalSafeUrl(false),
      instagram: optionalSafeUrl(false),
    })
    .optional(),
});
