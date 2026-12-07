import "server-only";

import { connectToDatabase } from "@/lib/mongodb/connection";
import { ArticleModel, CommentModel } from "@/lib/mongodb/models";

export interface NewsroomAnalyticsData {
  summary: {
    totalViews: number;
    publishedCount: number;
    avgViewsPerArticle: number;
    pendingComments: number;
  };
  byStatus: { status: string; count: number }[];
  byLanguage: { language: string; count: number; views: number }[];
  byCategory: { name: string; count: number; views: number }[];
  byAuthor: { name: string; count: number; views: number }[];
  topArticles: {
    id: string;
    title: string;
    slug: string;
    views: number;
    language: string;
  }[];
}

export async function getNewsroomAnalytics(): Promise<NewsroomAnalyticsData> {
  await connectToDatabase();

  const [
    statusAgg,
    languageAgg,
    categoryAgg,
    authorAgg,
    topRaw,
    pendingComments,
  ] = await Promise.all([
    ArticleModel.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    ArticleModel.aggregate<{ _id: string; count: number; views: number }>([
      { $match: { status: "published" } },
      {
        $group: {
          _id: "$language",
          count: { $sum: 1 },
          views: { $sum: "$views" },
        },
      },
    ]),
    ArticleModel.aggregate<{ _id: string; count: number; views: number }>([
      { $match: { status: "published" } },
      {
        $lookup: {
          from: "categories",
          localField: "category",
          foreignField: "_id",
          as: "catDoc",
        },
      },
      { $unwind: { path: "$catDoc", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ["$catDoc.name", "Uncategorized"] },
          count: { $sum: 1 },
          views: { $sum: "$views" },
        },
      },
      { $sort: { views: -1 } },
    ]),
    ArticleModel.aggregate<{ _id: string; count: number; views: number }>([
      { $match: { status: "published" } },
      {
        $lookup: {
          from: "authors",
          localField: "author",
          foreignField: "_id",
          as: "authorDoc",
        },
      },
      { $unwind: { path: "$authorDoc", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ["$authorDoc.name", "Unknown"] },
          count: { $sum: 1 },
          views: { $sum: "$views" },
        },
      },
      { $sort: { views: -1 } },
      { $limit: 8 },
    ]),
    ArticleModel.find({ status: "published" })
      .select("title slug views language")
      .sort({ views: -1 })
      .limit(10)
      .lean<
        {
          _id: { toString(): string };
          title: string;
          slug: string;
          views: number;
          language: string;
        }[]
      >(),
    CommentModel.countDocuments({ status: "pending" }),
  ]);

  const totalViews = languageAgg.reduce((sum, row) => sum + row.views, 0);
  const publishedCount = languageAgg.reduce((sum, row) => sum + row.count, 0);
  const avgViewsPerArticle =
    publishedCount > 0 ? Math.round(totalViews / publishedCount) : 0;

  return {
    summary: {
      totalViews,
      publishedCount,
      avgViewsPerArticle,
      pendingComments,
    },
    byStatus: statusAgg.map((s) => ({ status: s._id, count: s.count })),
    byLanguage: languageAgg.map((l) => ({
      language: l._id === "ne" ? "Nepali (नेपाली)" : "English",
      count: l.count,
      views: l.views,
    })),
    byCategory: categoryAgg.map((c) => ({
      name: c._id,
      count: c.count,
      views: c.views,
    })),
    byAuthor: authorAgg.map((a) => ({
      name: a._id,
      count: a.count,
      views: a.views,
    })),
    topArticles: topRaw.map((a) => ({
      id: a._id.toString(),
      title: a.title,
      slug: a.slug,
      views: a.views ?? 0,
      language: a.language,
    })),
  };
}
