import type { SupportedLanguage } from "@/types";

export interface SiteConfig {
  name: string;
  tagline: string;
  description: string;
  defaultLanguage: SupportedLanguage;
  supportedLanguages: readonly SupportedLanguage[];
  localeMap: Record<SupportedLanguage, string>;
  socialLinks: {
    facebook: string;
    x: string;
    youtube: string;
    instagram: string;
  };
}

export const siteConfig: SiteConfig = {
  name: "Simapari",
  tagline: "Independent Digital Newspaper",
  description:
    "Simapari is a modern bilingual digital newspaper delivering credible national, international, politics, business, technology, sports, and opinion journalism.",
  defaultLanguage: "ne",
  supportedLanguages: ["ne", "en"],
  localeMap: {
    ne: "ne_NP",
    en: "en_US",
  },
  socialLinks: {
    facebook: "https://facebook.com",
    x: "https://x.com",
    youtube: "https://youtube.com",
    instagram: "https://instagram.com",
  },
};
