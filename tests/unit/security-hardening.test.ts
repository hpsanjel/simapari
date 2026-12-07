import { describe, expect, it } from "vitest";
import { matchesImageMagicBytes } from "@/lib/storage/image-magic";
import { getSafeHref, isSafeHttpUrl } from "@/lib/url";
import { advertisementBodySchema } from "@/features/advertisements/validators/ad.validator";
import { createArticleSchema } from "@/features/articles/validators/article.validator";

describe("security hardening helpers", () => {
  it("verifies magic bytes for supported image formats and rejects spoofed files", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const gif = new TextEncoder().encode("GIF89a...");
    const webp = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);
    const avif = new TextEncoder().encode("\x00\x00\x00\x20ftypavif");
    const fakeHtml = new TextEncoder().encode("<html><script>alert(1)</script></html>");

    expect(matchesImageMagicBytes(jpeg, "image/jpeg")).toBe(true);
    expect(matchesImageMagicBytes(png, "image/png")).toBe(true);
    expect(matchesImageMagicBytes(gif, "image/gif")).toBe(true);
    expect(matchesImageMagicBytes(webp, "image/webp")).toBe(true);
    expect(matchesImageMagicBytes(avif, "image/avif")).toBe(true);

    expect(matchesImageMagicBytes(fakeHtml, "image/png")).toBe(false);
    expect(matchesImageMagicBytes(png, "image/jpeg")).toBe(false);
    expect(matchesImageMagicBytes(png, "image/svg+xml")).toBe(false);
  });

  it("blocks dangerous URL protocols while permitting safe http(s) and relative URLs", () => {
    expect(isSafeHttpUrl("https://simapari.com/news")).toBe(true);
    expect(isSafeHttpUrl("http://localhost:3000/test")).toBe(true);
    expect(isSafeHttpUrl("/uploads/cover.jpg", { allowRelative: true })).toBe(true);

    expect(isSafeHttpUrl("/uploads/cover.jpg")).toBe(false);
    expect(isSafeHttpUrl("//evil.com/phish", { allowRelative: true })).toBe(false);
    expect(isSafeHttpUrl("javascript:alert(1)", { allowRelative: true })).toBe(false);
    expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);

    expect(getSafeHref("javascript:alert(1)", "https://simapari.com")).toBe(
      "https://simapari.com"
    );
  });

  it("rejects unsafe URLs in advertisement and article schemas", () => {
    expect(() =>
      advertisementBodySchema.parse({
        title: "Bad Ad",
        slot: "sidebar",
        targetUrl: "javascript:alert(1)",
      })
    ).toThrow();

    expect(() =>
      createArticleSchema.parse({
        title: "Test Story",
        category: "cat-1",
        author: "auth-1",
        videoUrl: "javascript:alert(1)",
      })
    ).toThrow();

    const validAd = advertisementBodySchema.parse({
      title: "Valid Sponsor",
      slot: "sidebar",
      imageUrl: "",
      targetUrl: "https://example.com",
    });
    expect(validAd.targetUrl).toBe("https://example.com");
  });
});
