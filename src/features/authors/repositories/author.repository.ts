import "server-only";

import { connectToDatabase } from "@/lib/mongodb/connection";
import { AuthorModel, ArticleModel } from "@/lib/mongodb/models";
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

  const doc = await AuthorModel.findOne({
    slug: slug.toLowerCase(),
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
