import type { ArticleStatus, SupportedLanguage, UserRole } from "@/types";

export const SUPPORTED_LANGUAGES: readonly SupportedLanguage[] = ["ne", "en"] as const;

export const DEFAULT_LANGUAGE: SupportedLanguage = "ne";

export const USER_ROLES: readonly UserRole[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "EDITOR",
  "JOURNALIST",
  "CONTRIBUTOR",
] as const;

export const ARTICLE_STATUSES: readonly ArticleStatus[] = [
  "draft",
  "review",
  "approved",
  "scheduled",
  "published",
  "archived",
] as const;

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
