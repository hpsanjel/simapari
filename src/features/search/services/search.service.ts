import "server-only";

import { z } from "zod";
import { searchPublishedArticles } from "@/features/articles/repositories/public-article.repository";
import {
  findActiveCategories,
  findCategoryBySlug,
  type PublicCategoryRecord,
} from "@/features/categories/repositories/category.repository";
import type { EditorialArticle } from "@/types/editorial";
import type { PaginatedResult, SupportedLanguage } from "@/types";

const searchInputSchema = z.object({
  q: z.string().trim().max(120).default(""),
  category: z.string().trim().max(80).optional(),
  language: z.enum(["ne", "en"]).optional(),
  sort: z.enum(["latest", "views"]).default("latest"),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(30).default(12),
});

export async function searchPublicNews(rawParams: {
  q?: string;
  category?: string;
  language?: string;
  sort?: string;
  page?: string | number;
  limit?: string | number;
}): Promise<{
  query: string;
  selectedCategorySlug: string;
  selectedLanguage?: SupportedLanguage;
  selectedSort: "latest" | "views";
  categories: PublicCategoryRecord[];
  results: PaginatedResult<EditorialArticle>;
}> {
  const parsed = searchInputSchema.safeParse({
    q: rawParams.q ?? "",
    category: rawParams.category || undefined,
    language: rawParams.language || undefined,
    sort: rawParams.sort || "latest",
    page: rawParams.page ?? 1,
    limit: rawParams.limit ?? 12,
  });

  const input = parsed.success
    ? parsed.data
    : {
        q: "",
        category: undefined,
        language: undefined,
        sort: "latest" as const,
        page: 1,
        limit: 12,
      };

  const [categories, selectedCategory] = await Promise.all([
    findActiveCategories(),
    input.category ? findCategoryBySlug(input.category) : Promise.resolve(null),
  ]);

  const results = await searchPublishedArticles({
    query: input.q,
    categoryId: selectedCategory?.id,
    language: input.language,
    sort: input.sort,
    page: input.page,
    limit: input.limit,
  });

  return {
    query: input.q,
    selectedCategorySlug: selectedCategory?.slug ?? "",
    selectedLanguage: input.language,
    selectedSort: input.sort,
    categories,
    results,
  };
}
