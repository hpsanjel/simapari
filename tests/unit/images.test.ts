import { describe, expect, it } from "vitest";
import { isUnconfiguredExternalImage, isValidImageSrc } from "@/lib/images";

describe("image helpers", () => {
  it("validates relative and http/https image URLs", () => {
    expect(isValidImageSrc("/images/hero.jpg")).toBe(true);
    expect(isValidImageSrc("https://res.cloudinary.com/demo/image/upload/sample.jpg")).toBe(true);
    expect(
      isValidImageSrc(
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSU2-AUI1rV6J2E8w0YOa_6v8-LpmFaKyf4gsapD8PQlGR9J8aRvRKdio&s=10"
      )
    ).toBe(true);

    expect(isValidImageSrc("")).toBe(false);
    expect(isValidImageSrc("   ")).toBe(false);
    expect(isValidImageSrc(null)).toBe(false);
    expect(isValidImageSrc("//evil.com/img.png")).toBe(false);
    expect(isValidImageSrc("javascript:alert(1)")).toBe(false);
    expect(isValidImageSrc("not-a-url")).toBe(false);
  });

  it("identifies unconfigured external hosts while keeping configured hosts optimized", () => {
    expect(isUnconfiguredExternalImage("/uploads/photo.webp")).toBe(false);
    expect(isUnconfiguredExternalImage("https://res.cloudinary.com/simapari/image/upload/v1/a.jpg")).toBe(false);
    expect(isUnconfiguredExternalImage("https://simapari-media.s3.ap-south-1.amazonaws.com/a.jpg")).toBe(false);
    expect(isUnconfiguredExternalImage("http://localhost:3000/a.jpg")).toBe(false);

    expect(
      isUnconfiguredExternalImage(
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSU2-AUI1rV6J2E8w0YOa_6v8-LpmFaKyf4gsapD8PQlGR9J8aRvRKdio&s=10"
      )
    ).toBe(true);
    expect(isUnconfiguredExternalImage("https://images.unsplash.com/photo-123")).toBe(true);
  });
});
