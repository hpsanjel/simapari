import { describe, expect, it } from "vitest";
import { hasPermission } from "@/config/permissions";

describe("RBAC permissions matrix", () => {
  it("grants SUPER_ADMIN full access including system configuration and users", () => {
    expect(hasPermission("SUPER_ADMIN", "system:configure")).toBe(true);
    expect(hasPermission("SUPER_ADMIN", "users:manage")).toBe(true);
    expect(hasPermission("SUPER_ADMIN", "articles:publish")).toBe(true);
  });

  it("prevents ADMIN from system:configure while allowing user & content management", () => {
    expect(hasPermission("ADMIN", "system:configure")).toBe(false);
    expect(hasPermission("ADMIN", "users:manage")).toBe(true);
    expect(hasPermission("ADMIN", "articles:publish")).toBe(true);
  });

  it("allows EDITOR to approve, publish, and delete media but not manage users", () => {
    expect(hasPermission("EDITOR", "articles:approve")).toBe(true);
    expect(hasPermission("EDITOR", "articles:publish")).toBe(true);
    expect(hasPermission("EDITOR", "media:delete")).toBe(true);
    expect(hasPermission("EDITOR", "users:manage")).toBe(false);
  });

  it("restricts JOURNALIST from approving, publishing, or editing others' articles", () => {
    expect(hasPermission("JOURNALIST", "articles:create")).toBe(true);
    expect(hasPermission("JOURNALIST", "articles:submit_review")).toBe(true);
    expect(hasPermission("JOURNALIST", "media:upload")).toBe(true);
    expect(hasPermission("JOURNALIST", "articles:approve")).toBe(false);
    expect(hasPermission("JOURNALIST", "articles:publish")).toBe(false);
    expect(hasPermission("JOURNALIST", "articles:edit_any")).toBe(false);
  });

  it("restricts CONTRIBUTOR to drafts and review submission only", () => {
    expect(hasPermission("CONTRIBUTOR", "articles:create")).toBe(true);
    expect(hasPermission("CONTRIBUTOR", "articles:submit_review")).toBe(true);
    expect(hasPermission("CONTRIBUTOR", "media:upload")).toBe(false);
    expect(hasPermission("CONTRIBUTOR", "articles:publish")).toBe(false);
  });
});
