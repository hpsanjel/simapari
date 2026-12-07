import { describe, expect, it } from "vitest";
import {
  createCloudinarySignature,
  getCloudinaryRootFolder,
  resolveUploadFolder,
} from "@/lib/storage/cloudinary-folder";

describe("Cloudinary folder isolation", () => {
  it("defaults root folder to simapari", () => {
    expect(getCloudinaryRootFolder(undefined)).toBe("simapari");
    expect(resolveUploadFolder(undefined, undefined)).toBe("simapari/media");
  });

  it("organizes articles, categories, authors, and ads under the simapari root", () => {
    expect(resolveUploadFolder("articles/national")).toBe(
      "simapari/articles/national"
    );
    expect(resolveUploadFolder("articles/content")).toBe(
      "simapari/articles/content"
    );
    expect(resolveUploadFolder("authors")).toBe("simapari/authors");
    expect(resolveUploadFolder("advertisements")).toBe(
      "simapari/advertisements"
    );
  });

  it("blocks path traversal and sanitizes custom folder inputs", () => {
    expect(resolveUploadFolder("../../other-site/secrets")).toBe(
      "simapari/other-site/secrets"
    );
    expect(resolveUploadFolder("///", "Simapari Prod")).toBe(
      "simapari-prod/media"
    );
  });

  it("builds deterministic sorted SHA-1 Cloudinary signatures", () => {
    const sig1 = createCloudinarySignature(
      { timestamp: 1700000000, folder: "simapari/articles/national" },
      "mysecret"
    );
    const sig2 = createCloudinarySignature(
      { folder: "simapari/articles/national", timestamp: 1700000000 },
      "mysecret"
    );
    expect(sig1).toBe(sig2);
    expect(sig1).toHaveLength(40);
  });
});
