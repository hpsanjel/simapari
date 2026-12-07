export const DESIGN_TOKENS = {
  container: {
    maxWidth: "1320px",
    narrowWidth: "780px",
    paddingX: {
      mobile: "1rem",
      tablet: "1.5rem",
      desktop: "2rem",
    },
  },
  breakpoints: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    "2xl": 1320,
  },
  aspectRatios: {
    hero: "16 / 9",
    landscape: "16 / 10",
    card: "3 / 2",
    square: "1 / 1",
    video: "16 / 9",
  },
  elevation: {
    none: "shadow-none",
    subtle: "shadow-[0_1px_2px_rgba(17,24,39,0.05)]",
    editorial: "shadow-[0_4px_16px_rgba(17,24,39,0.07)]",
  },
} as const;
