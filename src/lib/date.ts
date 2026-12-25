import type { SupportedLanguage } from "@/types";

export function formatEditorialDate(
  isoDate: string,
  language: SupportedLanguage = "en"
): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat(language === "ne" ? "ne-NP" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatMastheadDate(
  date: Date = new Date(),
  language: SupportedLanguage = "en"
): string {
  return new Intl.DateTimeFormat(language === "ne" ? "ne-NP" : "en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatCompactMastheadDate(
  date: Date = new Date(),
  language: SupportedLanguage = "en"
): string {
  return new Intl.DateTimeFormat(language === "ne" ? "ne-NP" : "en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}
