import "server-only";

import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/mongodb/connection";
import { CategoryModel, TagModel } from "@/lib/mongodb/models";
import { ConflictError, NotFoundError } from "@/server/utils/errors";
import { createSlug } from "@/server/utils/slug";

export interface AdminCategoryItem {
  id: string;
  name: string;
  nameNe?: string;
  slug: string;
  description?: string;
  parent?: string | null;
  order: number;
  showInNav: boolean;
  isActive: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

export interface AdminTagItem {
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
  parent?: { toString(): string } | null;
  order: number;
  showInNav: boolean;
  isActive: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

function mapCategory(doc: CategoryLean): AdminCategoryItem {
  return {
    id: doc._id.toString(),
    name: doc.name,
    nameNe: doc.nameNe,
    slug: doc.slug,
    description: doc.description,
    parent: doc.parent ? doc.parent.toString() : null,
    order: doc.order,
    showInNav: doc.showInNav,
    isActive: doc.isActive,
    seoTitle: doc.seoTitle,
    seoDescription: doc.seoDescription,
  };
}

export async function listAllCategories(): Promise<AdminCategoryItem[]> {
  await connectToDatabase();
  const docs = await CategoryModel.find({})
    .sort({ order: 1, name: 1 })
    .lean<CategoryLean[]>();
  return docs.map(mapCategory);
}

export async function createCategory(input: {
  name: string;
  nameNe?: string;
  slug?: string;
  description?: string;
  parent?: string | null;
  accentColor?: string;
  order?: number;
  showInNav?: boolean;
  isActive?: boolean;
  seoTitle?: string;
  seoDescription?: string;
}): Promise<AdminCategoryItem> {
  await connectToDatabase();
  const slug = createSlug(input.slug || input.name, "category");
  const existing = await CategoryModel.findOne({ slug }).lean();
  if (existing) {
    throw new ConflictError(`Category slug "${slug}" already exists`);
  }

  const created = await CategoryModel.create({
    ...input,
    slug,
    parent: input.parent || null,
  });

  revalidatePath("/", "layout");
  return mapCategory(created.toObject() as unknown as CategoryLean);
}

export async function updateCategory(
  id: string,
  input: Partial<{
    name: string;
    nameNe?: string;
    slug?: string;
    description?: string;
    parent?: string | null;
    order: number;
    showInNav: boolean;
    isActive: boolean;
    seoTitle?: string;
    seoDescription?: string;
  }>
): Promise<AdminCategoryItem> {
  await connectToDatabase();
  const doc = await CategoryModel.findById(id);
  if (!doc) {
    throw new NotFoundError("Category not found");
  }

  if (input.slug && input.slug !== doc.slug) {
    const newSlug = createSlug(input.slug, "category");
    const duplicate = await CategoryModel.findOne({
      slug: newSlug,
      _id: { $ne: id },
    }).lean();
    if (duplicate) {
      throw new ConflictError(`Category slug "${newSlug}" already exists`);
    }
    doc.slug = newSlug;
  }

  Object.assign(doc, {
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.nameNe !== undefined ? { nameNe: input.nameNe } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(input.parent !== undefined ? { parent: input.parent || null } : {}),
    ...(input.order !== undefined ? { order: input.order } : {}),
    ...(input.showInNav !== undefined ? { showInNav: input.showInNav } : {}),
    ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    ...(input.seoTitle !== undefined ? { seoTitle: input.seoTitle } : {}),
    ...(input.seoDescription !== undefined
      ? { seoDescription: input.seoDescription }
      : {}),
  });

  await doc.save();
  revalidatePath("/", "layout");
  return mapCategory(doc.toObject() as unknown as CategoryLean);
}

export async function deleteCategory(id: string): Promise<void> {
  await connectToDatabase();
  const doc = await CategoryModel.findByIdAndDelete(id);
  if (!doc) {
    throw new NotFoundError("Category not found");
  }
  revalidatePath("/", "layout");
}

export async function listAllTags(): Promise<AdminTagItem[]> {
  await connectToDatabase();
  const docs = await TagModel.find({})
    .sort({ name: 1 })
    .lean<{ _id: { toString(): string }; name: string; slug: string; description?: string }[]>();
  return docs.map((d) => ({
    id: d._id.toString(),
    name: d.name,
    slug: d.slug,
    description: d.description,
  }));
}

export async function createTag(input: {
  name: string;
  slug?: string;
  description?: string;
}): Promise<AdminTagItem> {
  await connectToDatabase();
  const slug = createSlug(input.slug || input.name, "tag");
  const existing = await TagModel.findOne({ slug }).lean();
  if (existing) {
    throw new ConflictError(`Tag "${slug}" already exists`);
  }
  const created = await TagModel.create({
    name: input.name,
    slug,
    description: input.description,
  });
  return {
    id: created._id.toString(),
    name: created.name,
    slug: created.slug,
    description: created.description,
  };
}

export async function deleteTag(id: string): Promise<void> {
  await connectToDatabase();
  const deleted = await TagModel.findByIdAndDelete(id);
  if (!deleted) {
    throw new NotFoundError("Tag not found");
  }
}
