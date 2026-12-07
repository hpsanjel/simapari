import "server-only";

import { connectToDatabase } from "@/lib/mongodb/connection";
import { AuthorModel, ArticleModel } from "@/lib/mongodb/models";
import { normalizeLookupSlug } from "@/server/utils/slug";
import type { AuthorSummary } from "@/types/editorial";

interface AuthorLean {
  _id: { toString(): string };
  name: string;
  slug: string;
  roleTitle?: string;
  bio?: string;
  avatarUrl?: string;
  email?: string;
}

export async function findAuthorBySlug(
  slug: string
): Promise<AuthorSummary | null> {
  await connectToDatabase();
  const normalizedSlug = normalizeLookupSlug(slug);
  if (!normalizedSlug) {
    return null;
  }

  const doc = await AuthorModel.findOne({
    slug: normalizedSlug,
    isActive: true,
  }).lean<AuthorLean | null>();

  if (!doc) {
    return null;
  }

  const articleCount = await ArticleModel.countDocuments({
    author: doc._id.toString(),
    status: "published",
  });

  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    roleTitle: doc.roleTitle,
    bio: doc.bio,
    avatarUrl: doc.avatarUrl,
    email: doc.email,
    articleCount,
  };
}
