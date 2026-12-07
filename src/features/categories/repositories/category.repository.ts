import "server-only";

import { connectToDatabase } from "@/lib/mongodb/connection";
import { CategoryModel, TagModel } from "@/lib/mongodb/models";
import { normalizeLookupSlug } from "@/server/utils/slug";

export interface PublicCategoryRecord {
  id: string;
  name: string;
  nameNe?: string;
  slug: string;
  description?: string;
  accentColor?: string;
  order: number;
  showInNav: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

export interface PublicTagRecord {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

interface CategoryLean {
  _id: { toString(): string };
  name: string;
  nameNe?: string;
  slug: string;
  description?: string;
  accentColor?: string;
  order: number;
  showInNav: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

interface TagLean {
  _id: { toString(): string };
  name: string;
  slug: string;
  description?: string;
}

function mapCategory(doc: CategoryLean): PublicCategoryRecord {
  return {
    id: doc._id.toString(),
    name: doc.name,
    nameNe: doc.nameNe,
    slug: doc.slug,
    description: doc.description,
    accentColor: doc.accentColor,
    order: doc.order,
    showInNav: doc.showInNav,
    seoTitle: doc.seoTitle,
    seoDescription: doc.seoDescription,
  };
}

export async function findActiveCategories(): Promise<PublicCategoryRecord[]> {
  await connectToDatabase();
  const docs = await CategoryModel.find({ isActive: true })
    .sort({ order: 1, name: 1 })
    .lean<CategoryLean[]>();
  return docs.map(mapCategory);
}

export async function findCategoryBySlug(
  slug: string
): Promise<PublicCategoryRecord | null> {
  await connectToDatabase();
  const normalizedSlug = normalizeLookupSlug(slug);
  if (!normalizedSlug) {
    return null;
  }
  const doc = await CategoryModel.findOne({
    slug: normalizedSlug,
    isActive: true,
  }).lean<CategoryLean | null>();

  return doc ? mapCategory(doc) : null;
}

export async function findTagBySlug(
  slug: string
): Promise<PublicTagRecord | null> {
  await connectToDatabase();
  const normalizedSlug = normalizeLookupSlug(slug);
  if (!normalizedSlug) {
    return null;
  }
  const doc = await TagModel.findOne({
    slug: normalizedSlug,
  }).lean<TagLean | null>();

  if (!doc) {
    return null;
  }

  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
  };
}
