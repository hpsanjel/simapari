import "server-only";

import { connectToDatabase } from "@/lib/mongodb/connection";
import { AuthorModel } from "@/lib/mongodb/models";
import { ConflictError, NotFoundError } from "@/server/utils/errors";
import { createSlug } from "@/server/utils/slug";

export interface AdminAuthorItem {
  id: string;
  name: string;
  slug: string;
  roleTitle?: string;
  bio?: string;
  avatarUrl?: string;
  email?: string;
  isActive: boolean;
}

interface AuthorLean {
  _id: { toString(): string };
  name: string;
  slug: string;
  roleTitle?: string;
  bio?: string;
  avatarUrl?: string;
  email?: string;
  isActive: boolean;
}

function mapAuthor(doc: AuthorLean): AdminAuthorItem {
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    roleTitle: doc.roleTitle,
    bio: doc.bio,
    avatarUrl: doc.avatarUrl,
    email: doc.email,
    isActive: doc.isActive,
  };
}

export async function listAllAuthors(): Promise<AdminAuthorItem[]> {
  await connectToDatabase();
  const docs = await AuthorModel.find({})
    .sort({ name: 1 })
    .lean<AuthorLean[]>();
  return docs.map(mapAuthor);
}

export async function createAuthor(input: {
  name: string;
  slug?: string;
  roleTitle?: string;
  bio?: string;
  avatarUrl?: string;
  email?: string;
  isActive?: boolean;
}): Promise<AdminAuthorItem> {
  await connectToDatabase();
  const slug = createSlug(input.slug || input.name, "author");
  const existing = await AuthorModel.findOne({ slug }).lean();
  if (existing) {
    throw new ConflictError(`Author slug "${slug}" already exists`);
  }

  const created = await AuthorModel.create({
    ...input,
    slug,
    email: input.email || undefined,
  });

  return mapAuthor(created.toObject() as unknown as AuthorLean);
}

export async function updateAuthor(
  id: string,
  input: Partial<{
    name: string;
    slug?: string;
    roleTitle?: string;
    bio?: string;
    avatarUrl?: string;
    email?: string;
    isActive: boolean;
  }>
): Promise<AdminAuthorItem> {
  await connectToDatabase();
  const doc = await AuthorModel.findById(id);
  if (!doc) {
    throw new NotFoundError("Author not found");
  }

  if (input.slug && input.slug !== doc.slug) {
    const newSlug = createSlug(input.slug, "author");
    const duplicate = await AuthorModel.findOne({
      slug: newSlug,
      _id: { $ne: id },
    }).lean();
    if (duplicate) {
      throw new ConflictError(`Author slug "${newSlug}" already exists`);
    }
    doc.slug = newSlug;
  }

  Object.assign(doc, {
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.roleTitle !== undefined ? { roleTitle: input.roleTitle } : {}),
    ...(input.bio !== undefined ? { bio: input.bio } : {}),
    ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
    ...(input.email !== undefined ? { email: input.email || undefined } : {}),
    ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
  });

  await doc.save();
  return mapAuthor(doc.toObject() as unknown as AuthorLean);
}

export async function deleteAuthor(id: string): Promise<void> {
  await connectToDatabase();
  const deleted = await AuthorModel.findByIdAndDelete(id);
  if (!deleted) {
    throw new NotFoundError("Author not found");
  }
}
