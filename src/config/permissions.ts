import type { UserRole } from "@/types";

export type Permission =
  | "system:configure"
  | "users:manage"
  | "settings:manage"
  | "categories:manage"
  | "authors:manage"
  | "articles:create"
  | "articles:edit_own"
  | "articles:edit_any"
  | "articles:submit_review"
  | "articles:approve"
  | "articles:publish"
  | "articles:archive"
  | "media:upload"
  | "media:delete"
  | "comments:moderate"
  | "ads:manage";

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  SUPER_ADMIN: [
    "system:configure",
    "users:manage",
    "settings:manage",
    "categories:manage",
    "authors:manage",
    "articles:create",
    "articles:edit_own",
    "articles:edit_any",
    "articles:submit_review",
    "articles:approve",
    "articles:publish",
    "articles:archive",
    "media:upload",
    "media:delete",
    "comments:moderate",
    "ads:manage",
  ],
  ADMIN: [
    "users:manage",
    "settings:manage",
    "categories:manage",
    "authors:manage",
    "articles:create",
    "articles:edit_own",
    "articles:edit_any",
    "articles:submit_review",
    "articles:approve",
    "articles:publish",
    "articles:archive",
    "media:upload",
    "media:delete",
    "comments:moderate",
    "ads:manage",
  ],
  EDITOR: [
    "categories:manage",
    "authors:manage",
    "articles:create",
    "articles:edit_own",
    "articles:edit_any",
    "articles:submit_review",
    "articles:approve",
    "articles:publish",
    "articles:archive",
    "media:upload",
    "media:delete",
    "comments:moderate",
  ],
  JOURNALIST: [
    "articles:create",
    "articles:edit_own",
    "articles:submit_review",
    "media:upload",
  ],
  CONTRIBUTOR: [
    "articles:create",
    "articles:edit_own",
    "articles:submit_review",
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
