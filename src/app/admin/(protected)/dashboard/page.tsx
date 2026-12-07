import { Suspense } from "react";
import Link from "next/link";
import { Eye, FileCheck, FileEdit, FileText, Plus, Users } from "lucide-react";
import { requireSession } from "@/server/auth/guards";
import { getDashboardOverview } from "@/features/articles/services/admin-article.service";
import { formatEditorialDate } from "@/lib/date";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";
import { buttonVariants } from "@/components/ui/button";

async function AdminDashboardContent() {
  await requireSession();
  const data = await getDashboardOverview();

  const statCards = [
    { label: "Total Articles", value: data.stats.totalArticles, icon: FileText },
    { label: "Published", value: data.stats.publishedArticles, icon: FileCheck },
    { label: "Drafts", value: data.stats.draftArticles, icon: FileEdit },
    { label: "Pending Review", value: data.stats.pendingReviews, icon: Eye },
    { label: "Active Authors", value: data.stats.totalAuthors, icon: Users },
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-sm border border-border bg-background p-4"
            >
              <div className="flex items-center justify-between text-ink-muted">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-brand-crimson" aria-hidden="true" />
              </div>
              <p className="mt-2 font-heading text-3xl font-bold tabular-nums text-foreground">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-sm border border-border bg-background p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-heading text-lg font-bold">Recent Articles</h2>
            <Link
              href="/admin/articles"
              className="text-xs font-semibold text-brand-crimson hover:underline"
            >
              Manage all
            </Link>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-ink-muted">
                  <th className="py-2 pr-3">Headline</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.recentArticles.map((article) => (
                  <tr key={article.id}>
                    <td className="py-2.5 pr-3 font-medium text-foreground">
                      <span className="line-clamp-1">{article.title}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-ink-secondary">
                      {article.category.name}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="rounded-sm bg-surface-elevated px-2 py-0.5 text-xs font-semibold uppercase">
                        {article.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <Link
                        href={`/admin/articles/${article.id}/edit`}
                        className="text-xs font-semibold text-brand-crimson hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-sm border border-border bg-background p-5 lg:col-span-5">
          <h2 className="border-b border-border pb-3 font-heading text-lg font-bold">
            Most Viewed Stories
          </h2>
          <ul className="mt-3 divide-y divide-border">
            {data.mostViewedArticles.map((article) => (
              <li
                key={article.id}
                className="flex items-start justify-between gap-3 py-2.5 text-sm"
              >
                <Link
                  href={`/admin/articles/${article.id}/edit`}
                  className="line-clamp-2 font-medium text-foreground hover:text-brand-crimson"
                >
                  {article.title}
                </Link>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-ink-muted">
                  {article.views.toLocaleString()} views
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-sm border border-border bg-background p-5">
        <h2 className="border-b border-border pb-3 font-heading text-lg font-bold">
          Recent Publishing Activity
        </h2>
        {data.recentActivity.length === 0 ? (
          <p className="py-4 text-sm text-ink-muted">
            Editorial workflow actions will appear here.
          </p>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {data.recentActivity.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <div>
                  <span className="font-semibold text-foreground">
                    {entry.actorName}
                  </span>{" "}
                  <span className="text-ink-secondary">{entry.summary}</span>
                </div>
                <span className="text-xs text-ink-muted">
                  {formatEditorialDate(entry.createdAt, "en")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Newsroom Overview
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Monitor editorial pipeline, story performance, and recent desk activity.
          </p>
        </div>

        <Link href="/admin/articles/create" className={buttonVariants()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Article
        </Link>
      </div>

      <Suspense fallback={<AdminPageSkeleton />}>
        <AdminDashboardContent />
      </Suspense>
    </div>
  );
}
