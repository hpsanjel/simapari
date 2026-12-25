import "server-only";

import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/mongodb/connection";
import {
  AdvertisementModel,
  CommentModel,
  SettingModel,
  type AdPlacementSlot,
  type CommentStatus,
} from "@/lib/mongodb/models";
import { NotFoundError } from "@/server/utils/errors";
import type { SessionPayload } from "@/server/auth/session";

export interface AdminCommentReply {
  authorName: string;
  body: string;
  repliedAt: string;
}

export interface AdminCommentItem {
  id: string;
  articleTitle: string;
  articleSlug: string;
  authorName: string;
  authorEmail: string;
  body: string;
  status: CommentStatus;
  adminReply?: AdminCommentReply | null;
  createdAt: string;
}

export interface AdminAdvertisementItem {
  id: string;
  title: string;
  slot: AdPlacementSlot;
  imageUrl?: string;
  mobileImageUrl?: string;
  targetUrl?: string;
  altText?: string;
  isActive: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
}

export interface SiteSettingsDTO {
  siteName: string;
  siteTagline: string;
  footerAbout: string;
  contactEmail: string;
  breakingTickerEnabled: boolean;
  socialLinks: {
    facebook?: string;
    x?: string;
    youtube?: string;
    instagram?: string;
  };
}

export async function listComments(): Promise<AdminCommentItem[]> {
  await connectToDatabase();
  const docs = await CommentModel.find({})
    .populate("article", "title slug")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean<
      {
        _id: { toString(): string };
        article?: { title: string; slug: string } | null;
        authorName: string;
        authorEmail: string;
        body: string;
        status: CommentStatus;
        adminReply?: {
          authorName: string;
          body: string;
          repliedAt: Date;
        } | null;
        createdAt: Date;
      }[]
    >();

  return docs.map((d) => ({
    id: d._id.toString(),
    articleTitle: d.article?.title ?? "Deleted article",
    articleSlug: d.article?.slug ?? "",
    authorName: d.authorName,
    authorEmail: d.authorEmail,
    body: d.body,
    status: d.status,
    adminReply: d.adminReply?.body
      ? {
          authorName: d.adminReply.authorName,
          body: d.adminReply.body,
          repliedAt:
            d.adminReply.repliedAt instanceof Date
              ? d.adminReply.repliedAt.toISOString()
              : String(d.adminReply.repliedAt),
        }
      : null,
    createdAt: d.createdAt.toISOString(),
  }));
}

export async function updateComment(
  id: string,
  input: { status?: CommentStatus; replyBody?: string | null },
  session: SessionPayload
): Promise<void> {
  await connectToDatabase();

  const updateFields: Record<string, unknown> = {};
  if (input.status !== undefined) {
    updateFields.status = input.status;
    updateFields.moderatedBy = session.userId;
  }

  if (input.replyBody === null) {
    updateFields.adminReply = null;
  } else if (typeof input.replyBody === "string") {
    updateFields.adminReply = {
      body: input.replyBody,
      authorName: session.name?.trim() || "Editorial Team",
      repliedBy: session.userId,
      repliedAt: new Date(),
    };
    updateFields.moderatedBy = session.userId;
  }

  const updated = await CommentModel.findByIdAndUpdate(
    id,
    { $set: updateFields },
    { returnDocument: "after" }
  )
    .populate("article", "slug")
    .lean<{ article?: { slug?: string } | null } | null>();

  if (!updated) {
    throw new NotFoundError("Comment not found");
  }

  if (updated.article?.slug) {
    revalidatePath(`/news/${updated.article.slug}`);
  }
  revalidatePath("/admin/comments");
}

export async function deleteComment(id: string): Promise<void> {
  await connectToDatabase();
  const deleted = await CommentModel.findByIdAndDelete(id)
    .populate("article", "slug")
    .lean<{ article?: { slug?: string } | null } | null>();
  if (!deleted) {
    throw new NotFoundError("Comment not found");
  }
  if (deleted.article?.slug) {
    revalidatePath(`/news/${deleted.article.slug}`);
  }
  revalidatePath("/admin/comments");
}

export async function listAdvertisements(): Promise<AdminAdvertisementItem[]> {
  await connectToDatabase();
  const docs = await AdvertisementModel.find({})
    .sort({ updatedAt: -1 })
    .lean<
      {
        _id: { toString(): string };
        title: string;
        slot: AdPlacementSlot;
        imageUrl?: string;
        mobileImageUrl?: string;
        targetUrl?: string;
        altText?: string;
        isActive: boolean;
        startsAt?: Date | null;
        endsAt?: Date | null;
      }[]
    >();

  return docs.map((d) => ({
    id: d._id.toString(),
    title: d.title,
    slot: d.slot,
    imageUrl: d.imageUrl || undefined,
    mobileImageUrl: d.mobileImageUrl || undefined,
    targetUrl: d.targetUrl || undefined,
    altText: d.altText || undefined,
    isActive: d.isActive,
    startsAt: d.startsAt ? d.startsAt.toISOString() : null,
    endsAt: d.endsAt ? d.endsAt.toISOString() : null,
  }));
}

export async function createAdvertisement(input: {
  title: string;
  slot: AdPlacementSlot;
  imageUrl?: string;
  mobileImageUrl?: string;
  targetUrl?: string;
  altText?: string;
  isActive: boolean;
  startsAt?: Date | null;
  endsAt?: Date | null;
}): Promise<AdminAdvertisementItem> {
  await connectToDatabase();
  const created = await AdvertisementModel.create(input);
  revalidatePath("/", "layout");
  return {
    id: created._id.toString(),
    title: created.title,
    slot: created.slot,
    imageUrl: created.imageUrl || undefined,
    mobileImageUrl: created.mobileImageUrl || undefined,
    targetUrl: created.targetUrl || undefined,
    altText: created.altText || undefined,
    isActive: created.isActive,
    startsAt: created.startsAt ? created.startsAt.toISOString() : null,
    endsAt: created.endsAt ? created.endsAt.toISOString() : null,
  };
}

export async function updateAdvertisement(
  id: string,
  input: Partial<{
    title: string;
    slot: AdPlacementSlot;
    imageUrl?: string;
    mobileImageUrl?: string;
    targetUrl?: string;
    altText?: string;
    isActive: boolean;
    startsAt?: Date | null;
    endsAt?: Date | null;
  }>
): Promise<AdminAdvertisementItem> {
  await connectToDatabase();
  const doc = await AdvertisementModel.findByIdAndUpdate(
    id,
    { $set: input },
    { returnDocument: "after" }
  );
  if (!doc) {
    throw new NotFoundError("Advertisement not found");
  }
  revalidatePath("/", "layout");
  return {
    id: doc._id.toString(),
    title: doc.title,
    slot: doc.slot,
    imageUrl: doc.imageUrl || undefined,
    mobileImageUrl: doc.mobileImageUrl || undefined,
    targetUrl: doc.targetUrl || undefined,
    altText: doc.altText || undefined,
    isActive: doc.isActive,
    startsAt: doc.startsAt ? doc.startsAt.toISOString() : null,
    endsAt: doc.endsAt ? doc.endsAt.toISOString() : null,
  };
}

export async function deleteAdvertisement(id: string): Promise<void> {
  await connectToDatabase();
  const deleted = await AdvertisementModel.findByIdAndDelete(id);
  if (!deleted) {
    throw new NotFoundError("Advertisement not found");
  }
  revalidatePath("/", "layout");
}

export async function getSiteSettings(): Promise<SiteSettingsDTO> {
  await connectToDatabase();
  const doc = await SettingModel.findOne({ key: "global" }).lean<SiteSettingsDTO | null>();
  if (!doc) {
    return {
      siteName: "Simapari",
      siteTagline: "Independent Digital Newspaper",
      footerAbout:
        "Simapari delivers independent, credible bilingual journalism covering Nepal, South Asia, and global affairs.",
      contactEmail: "newsroom@simapari.com",
      breakingTickerEnabled: true,
      socialLinks: {},
    };
  }
  return {
    siteName: doc.siteName,
    siteTagline: doc.siteTagline,
    footerAbout: doc.footerAbout,
    contactEmail: doc.contactEmail,
    breakingTickerEnabled: doc.breakingTickerEnabled,
    socialLinks: doc.socialLinks ?? {},
  };
}

export async function updateSiteSettings(
  input: SiteSettingsDTO
): Promise<SiteSettingsDTO> {
  await connectToDatabase();
  const doc = await SettingModel.findOneAndUpdate(
    { key: "global" },
    { $set: { ...input, key: "global" } },
    { upsert: true, returnDocument: "after" }
  ).lean<SiteSettingsDTO>();

  revalidatePath("/", "layout");
  return {
    siteName: doc.siteName,
    siteTagline: doc.siteTagline,
    footerAbout: doc.footerAbout,
    contactEmail: doc.contactEmail,
    breakingTickerEnabled: doc.breakingTickerEnabled,
    socialLinks: doc.socialLinks ?? {},
  };
}
