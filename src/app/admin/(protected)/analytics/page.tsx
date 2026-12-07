import { Suspense } from "react";
import Link from "next/link";
import { BarChart3, Eye, FileCheck, MessageSquare } from "lucide-react";
import { requireSession } from "@/server/auth/guards";
import { getNewsroomAnalytics } from "@/features/articles/services/analytics.service";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";

async function AdminAnalyticsContent() {
  await requireSession();
  const data = await getNewsroomAnalytics();
  const maxCategoryViews = Math.max(
    1,
    ...data.byCategory.map((c) => c.views)
  );

  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-sm border border-border bg-background p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-ink-muted">
            <span>Total Read Views</span>
            <Eye className="h-4 w-4 text-brand-crimson" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold tabular-nums">
            {data.summary.totalViews.toLocaleString()}
          </p>
        </div>

        <div className="rounded-sm border border-border bg-background p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-ink-muted">
            <span>Published Stories</span>
            <FileCheck className="h-4 w-4 text-brand-crimson" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold tabular-nums">
            {data.summary.publishedCount}
          </p>
        </div>

        <div className="rounded-sm border border-border bg-background p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-ink-muted">
            <span>Avg Views / Story</span>
            <BarChart3 className="h-4 w-4 text-brand-crimson" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold tabular-nums">
            {data.summary.avgViewsPerArticle.toLocaleString()}
          </p>
        </div>

        <div className="rounded-sm border border-border bg-background p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-ink-muted">
            <span>Pending Comments</span>
            <MessageSquare className="h-4 w-4 text-brand-crimson" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold tabular-nums">
            {data.summary.pendingComments}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-sm border border-border bg-background p-5 lg:col-span-7">
          <h2 className="border-b border-border pb-3 font-heading text-lg font-bold">
            Category Performance (Views)
          </h2>
          <div className="mt-4 space-y-3.5">
            {data.byCategory.map((cat) => {
              const widthPct = Math.round((cat.views / maxCategoryViews) * 100);
              return (
                <div key={cat.name} className="space-y-1 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">
                      {cat.name}{" "}
                      <span className="text-xs text-ink-muted">
                        ({cat.count} stories)
                      </span>
                    </span>
                    <span className="font-semibold tabular-nums text-ink-secondary">
                      {cat.views.toLocaleString()} views
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-sm bg-surface-elevated">
                    <div
                      className="h-full bg-brand-crimson"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-6 lg:col-span-5">
          <div className="rounded-sm border border-border bg-background p-5">
            <h2 className="border-b border-border pb-3 font-heading text-lg font-bold">
              Language Edition Split
            </h2>
            <div className="mt-3 divide-y divide-border text-sm">
              {data.byLanguage.map((lang) => (
                <div
                  key={lang.language}
                  className="flex items-center justify-between py-2.5"
                >
                  <span className="font-medium">{lang.language}</span>
                  <span className="tabular-nums text-ink-secondary">
                    {lang.count} stories • {lang.views.toLocaleString()} views
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-sm border border-border bg-background p-5">
            <h2 className="border-b border-border pb-3 font-heading text-lg font-bold">
              Workflow Status Pipeline
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {data.byStatus.map((row) => (
                <div
                  key={row.status}
                  className="rounded-sm border border-border bg-surface-paper px-3 py-2 text-xs"
                >
                  <span className="font-bold uppercase">{row.status}:</span>{" "}
                  <span className="tabular-nums font-semibold">{row.count}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-sm border border-border bg-background p-5 lg:col-span-7">
          <h2 className="border-b border-border pb-3 font-heading text-lg font-bold">
            Top 10 Read Stories
          </h2>
          <ol className="mt-3 divide-y divide-border text-sm">
            {data.topArticles.map((art, index) => (
              <li
                key={art.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="font-heading font-bold tabular-nums text-brand-crimson">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Link
                    href={`/news/${art.slug}`}
                    target="_blank"
                    className="truncate font-medium hover:text-brand-crimson"
                  >
                    {art.title}
                  </Link>
                </div>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-ink-muted">
                  {art.views.toLocaleString()}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-sm border border-border bg-background p-5 lg:col-span-5">
          <h2 className="border-b border-border pb-3 font-heading text-lg font-bold">
            Top Journalists by Readership
          </h2>
          <ul className="mt-3 divide-y divide-border text-sm">
            {data.byAuthor.map((author) => (
              <li
                key={author.name}
                className="flex items-center justify-between py-2.5"
              >
                <span className="font-medium">{author.name}</span>
                <span className="text-xs tabular-nums text-ink-secondary">
                  {author.count} stories • {author.views.toLocaleString()} views
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
          Newsroom Analytics
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Readership engagement, category reach, language split, and editorial pipeline metrics.
        </p>
      </div>

      <Suspense fallback={<AdminPageSkeleton />}>
        <AdminAnalyticsContent />
      </Suspense>
    </div>
  );
}
