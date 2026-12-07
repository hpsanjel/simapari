export const AD_PLACEMENT_SLOTS = [
  "header_leaderboard",
  "sidebar",
  "inline",
  "footer",
] as const;

export type AdPlacementSlot = (typeof AD_PLACEMENT_SLOTS)[number];

export interface AdSlotMeta {
  slot: AdPlacementSlot;
  label: string;
  location: string;
  recommendedDesktop: string;
  recommendedMobile: string;
  variant: "leaderboard" | "sidebar" | "inline";
}

export const AD_SLOT_META: Record<AdPlacementSlot, AdSlotMeta> = {
  header_leaderboard: {
    slot: "header_leaderboard",
    label: "Header Leaderboard",
    location: "Top of Homepage & Category pages",
    recommendedDesktop: "970 × 90 px",
    recommendedMobile: "320 × 100 px",
    variant: "leaderboard",
  },
  sidebar: {
    slot: "sidebar",
    label: "Sidebar Rectangle",
    location: "Homepage, Article & Category sidebars",
    recommendedDesktop: "336 × 280 px",
    recommendedMobile: "300 × 250 px",
    variant: "sidebar",
  },
  inline: {
    slot: "inline",
    label: "Inline Banner",
    location: "Mid-Homepage & end of Article body",
    recommendedDesktop: "728 × 90 px",
    recommendedMobile: "320 × 100 px",
    variant: "inline",
  },
  footer: {
    slot: "footer",
    label: "Footer Banner",
    location: "Sitewide above the footer",
    recommendedDesktop: "970 × 90 px",
    recommendedMobile: "320 × 100 px",
    variant: "leaderboard",
  },
};
