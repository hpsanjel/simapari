import { describe, expect, it } from "vitest";
import { createSlug, normalizeLookupSlug } from "@/server/utils/slug";
import {
  articleTransitionSchema,
  createArticleSchema,
} from "@/features/articles/validators/article.validator";
import { submitCommentSchema } from "@/features/comments/validators/comment.validator";
import {
  advertisementBodySchema,
  commentModerationSchema,
} from "@/features/advertisements/validators/ad.validator";

describe("createSlug", () => {
  it("normalizes English titles into clean URL slugs", () => {
    expect(createSlug("Nepal Economy: Q3 Export Surge!")).toBe(
      "nepal-economy-q3-export-surge"
    );
  });

  it("preserves Unicode Nepali Devanagari letters safely", () => {
    const slug = createSlug("संसदीय समिति विधेयक पारित");
    expect(slug).toBe("संसदीय-समिति-विधेयक-पारित");
  });

  it("generates fallback slug for punctuation-only input", () => {
    const slug = createSlug("!!!", "news");
    expect(slug.startsWith("news-")).toBe(true);
  });
});

describe("normalizeLookupSlug", () => {
  it("decodes percent-encoded Unicode Nepali slugs and normalizes to NFC lowercase", () => {
    const slug = "nepos-norway-को-छैटौँ-साधारण-सभा-सम्पन्न";
    const encoded = encodeURIComponent(slug);
    expect(normalizeLookupSlug(encoded)).toBe(slug);
    expect(normalizeLookupSlug(`  ${slug.normalize("NFD")}  `)).toBe(slug);
  });

  it("handles malformed percent sequences gracefully", () => {
    expect(normalizeLookupSlug("Test-%E0%A4-Slug")).toBe("test-%e0%a4-slug");
  });
});

describe("Zod validators", () => {
  it("validates article creation payload and defaults status-free draft fields", () => {
    const parsed = createArticleSchema.parse({
      title: "Cross-border grid update",
      category: "cat-1",
      author: "auth-1",
    });
    expect(parsed.language).toBe("ne");
    expect(parsed.featured).toBe(false);
    expect(parsed.content.type).toBe("doc");
  });

  it("rejects invalid transition actions", () => {
    expect(() =>
      articleTransitionSchema.parse({ action: "force_delete" })
    ).toThrow();
  });

  it("validates public comment submission rules", () => {
    expect(() =>
      submitCommentSchema.parse({
        authorName: "A",
        authorEmail: "not-an-email",
        body: "hi",
      })
    ).toThrow();

    const valid = submitCommentSchema.parse({
      authorName: "Sita Sharma",
      authorEmail: "sita@example.com",
      body: "Clear and factual journalism on infrastructure.",
    });
    expect(valid.authorName).toBe("Sita Sharma");
  });

  it("validates advertisement payload including mobile creative and schedule range", () => {
    const validAd = advertisementBodySchema.parse({
      title: "Nepal Telecom 5G",
      slot: "header_leaderboard",
      imageUrl: "/uploads/desktop.png",
      mobileImageUrl: "/uploads/mobile.png",
      targetUrl: "https://ntc.net.np",
      startsAt: "2026-12-01T00:00:00.000Z",
      endsAt: "2026-12-31T23:59:59.999Z",
    });
    expect(validAd.slot).toBe("header_leaderboard");
    expect(validAd.mobileImageUrl).toBe("/uploads/mobile.png");

    expect(() =>
      advertisementBodySchema.parse({
        title: "Bad Schedule",
        slot: "sidebar",
        startsAt: "2026-12-15T00:00:00.000Z",
        endsAt: "2026-12-10T00:00:00.000Z",
      })
    ).toThrow();
  });

  it("validates comment moderation and admin reply payloads", () => {
    expect(commentModerationSchema.parse({ status: "approved" })).toEqual({
      status: "approved",
    });
    expect(
      commentModerationSchema.parse({
        status: "approved",
        replyBody: "  Thank you for reading!  ",
      })
    ).toEqual({
      status: "approved",
      replyBody: "Thank you for reading!",
    });
    expect(commentModerationSchema.parse({ replyBody: null })).toEqual({
      replyBody: null,
    });
    expect(() => commentModerationSchema.parse({})).toThrow();
    expect(() => commentModerationSchema.parse({ replyBody: "   " })).toThrow();
  });
});
