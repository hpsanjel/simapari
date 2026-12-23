import type {
  AuthorSummary,
  CategorySummary,
  EditorialArticle,
  MediaAsset,
  VideoArticle,
} from "@/types/editorial";
import type { SupportedLanguage } from "@/types";

export interface TagSummary {
  id: string;
  name: string;
  slug: string;
}

export interface TipTapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TipTapNode[];
  marks?: {
    type: string;
    attrs?: Record<string, unknown>;
  }[];
  text?: string;
}

export interface TranslationLink {
  slug: string;
  title: string;
  language: SupportedLanguage;
}

export interface PublicArticleDetail extends EditorialArticle {
  content: TipTapNode;
  updatedAt: string;
  subcategory?: CategorySummary;
  tags: TagSummary[];
  galleryImages: MediaAsset[];
  isOpinion: boolean;
  isVideo: boolean;
  videoUrl?: string;
  videoDuration?: string;
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  views: number;
  language: SupportedLanguage;
  translationGroupId?: string;
  translations?: TranslationLink[];
  authorDetail: AuthorSummary;
}

export interface HomepageSectionsData {
  breakingNews: {
    id: string;
    title: string;
    href: string;
    categoryName: string;
  }[];
  breakingSpotlights: EditorialArticle[];
  heroFeatured: EditorialArticle | null;
  heroSecondary: EditorialArticle[];
  latestNews: EditorialArticle[];
  trendingNews: EditorialArticle[];
  nationalNews: EditorialArticle[];
  internationalNews: EditorialArticle[];
  politicsNews: EditorialArticle[];
  businessNews: EditorialArticle[];
  technologyNews: EditorialArticle[];
  sportsNews: EditorialArticle[];
  entertainmentNews: EditorialArticle[];
  opinionNews: EditorialArticle[];
  videoNews: VideoArticle[];
}
