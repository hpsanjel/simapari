import type {
  AuthorSummary,
  BreakingNewsItem,
  EditorialArticle,
  VideoArticle,
} from "@/types/editorial";

/**
 * Sample bilingual preview fixtures used strictly by the /design-system
 * verification route. Production pages fetch live content from MongoDB.
 */
export const PREVIEW_AUTHORS: readonly AuthorSummary[] = [
  {
    id: "auth-1",
    name: "Aarav Adhikari",
    slug: "aarav-adhikari",
    roleTitle: "Chief Political Correspondent",
    bio: "Covers parliamentary affairs, federalism, and constitutional policy from Kathmandu.",
    articleCount: 142,
    email: "aarav@simapari.com",
  },
  {
    id: "auth-2",
    name: "प्रिया श्रेष्ठ",
    slug: "priya-shrestha",
    roleTitle: "Senior Economics Editor",
    bio: "अर्थतन्त्र, बैंकिङ प्रणाली र सीमापार व्यापार नीतिमा कलम चलाउँछिन्।",
    articleCount: 98,
  },
  {
    id: "auth-3",
    name: "Suman Koirala",
    slug: "suman-koirala",
    roleTitle: "Opinion Columnist",
    bio: "Writes weekly commentary on civic institutions, South Asian diplomacy, and public policy.",
    articleCount: 64,
  },
];

export const PREVIEW_BREAKING: readonly BreakingNewsItem[] = [
  {
    id: "brk-1",
    title: "Parliament convenes special winter session on fiscal reform bill",
    href: "/design-system#hero",
  },
  {
    id: "brk-2",
    title: "नेपाल–भारत सीमापार डिजिटल भुक्तानी सेवा विस्तारमा नयाँ सहमति",
    href: "/design-system#categories",
  },
  {
    id: "brk-3",
    title: "Central bank revises Q3 liquidity guidance for commercial lenders",
    href: "/design-system#grids",
  },
];

export const PREVIEW_ARTICLES: readonly EditorialArticle[] = [
  {
    id: "art-1",
    title: "Cross-border energy corridor reaches key transmission milestone across eastern Nepal",
    slug: "cross-border-energy-corridor-milestone",
    subtitle:
      "Grid synchronization tests begin ahead of dry-season power exchange agreements, promising stronger regional stability.",
    excerpt:
      "Grid synchronization tests begin ahead of dry-season power exchange agreements, promising stronger regional stability.",
    category: { id: "cat-nat", name: "National", slug: "national" },
    author: PREVIEW_AUTHORS[0],
    publishedAt: "2026-12-07T08:30:00.000Z",
    readingTimeMinutes: 5,
    isBreaking: true,
    isFeatured: true,
    language: "en",
  },
  {
    id: "art-2",
    title: "संसदीय समितिद्वारा सूचना प्रविधि तथा डिजिटल सेवा विधेयकमा संशोधन प्रस्ताव पारित",
    slug: "parliamentary-committee-it-bill",
    subtitle: "डेटा सुरक्षा र स्थानीय प्रविधि स्टार्टअप प्रवर्द्धनका प्रावधान थपिए।",
    excerpt: "डेटा सुरक्षा र स्थानीय प्रविधि स्टार्टअप प्रवर्द्धनका प्रावधान थपिए।",
    category: { id: "cat-pol", name: "राजनीति", slug: "politics" },
    author: PREVIEW_AUTHORS[1],
    publishedAt: "2026-12-07T07:45:00.000Z",
    readingTimeMinutes: 4,
    language: "ne",
  },
  {
    id: "art-3",
    title: "Export-oriented agro-processing hubs see 18% investment surge in Terai districts",
    slug: "agro-processing-investment-surge",
    excerpt:
      "Cold-chain logistics upgrades and streamlined customs clearance lift regional manufacturing output.",
    category: { id: "cat-biz", name: "Business", slug: "business" },
    author: PREVIEW_AUTHORS[1],
    publishedAt: "2026-12-07T06:15:00.000Z",
    readingTimeMinutes: 6,
    language: "en",
  },
  {
    id: "art-4",
    title: "Local engineering teams deploy solar-powered micro-grids in remote Karnali valleys",
    slug: "karnali-solar-micro-grids",
    excerpt:
      "Community cooperatives manage tariff collection and preventive maintenance across 14 mountain wards.",
    category: { id: "cat-tech", name: "Technology", slug: "technology" },
    author: PREVIEW_AUTHORS[0],
    publishedAt: "2026-12-06T16:20:00.000Z",
    readingTimeMinutes: 4,
    language: "en",
  },
  {
    id: "art-5",
    title: "Why municipal fiscal transparency determines the future of local governance",
    slug: "municipal-fiscal-transparency-opinion",
    excerpt:
      "Open procurement portals and citizen audits remain the strongest safeguard for public trust.",
    category: { id: "cat-op", name: "Opinion", slug: "opinion" },
    author: PREVIEW_AUTHORS[2],
    publishedAt: "2026-12-06T12:00:00.000Z",
    readingTimeMinutes: 7,
    language: "en",
  },
  {
    id: "art-6",
    title: "राष्ट्रिय क्रिकेट टोलीको बन्द प्रशिक्षण पोखरा र कीर्तिपुरमा सुरु",
    slug: "national-cricket-camp-begins",
    excerpt: "आगामी अन्तर्राष्ट्रिय शृङ्खलाको तयारीका लागि २४ खेलाडी सहभागी।",
    category: { id: "cat-spt", name: "खेलकुद", slug: "sports" },
    author: PREVIEW_AUTHORS[0],
    publishedAt: "2026-12-06T09:10:00.000Z",
    readingTimeMinutes: 3,
    language: "ne",
  },
];

export const PREVIEW_VIDEOS: readonly VideoArticle[] = [
  {
    ...PREVIEW_ARTICLES[0],
    id: "vid-1",
    durationLabel: "04:32",
  },
  {
    ...PREVIEW_ARTICLES[1],
    id: "vid-2",
    durationLabel: "06:18",
  },
  {
    ...PREVIEW_ARTICLES[2],
    id: "vid-3",
    durationLabel: "03:45",
  },
  {
    ...PREVIEW_ARTICLES[3],
    id: "vid-4",
    durationLabel: "05:10",
  },
];
