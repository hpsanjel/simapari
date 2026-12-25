"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchCategoryOption {
  id: string;
  slug: string;
  name: string;
}

interface SearchMobileFiltersProps {
  query: string;
  selectedLanguage?: string;
  selectedCategorySlug: string;
  selectedSort: "latest" | "views";
  categories: SearchCategoryOption[];
}

function buildUrl(params: {
  q?: string;
  category?: string;
  language?: string;
  sort?: string;
}) {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.category) sp.set("category", params.category);
  if (params.language) sp.set("language", params.language);
  if (params.sort && params.sort !== "latest") sp.set("sort", params.sort);
  const qs = sp.toString();
  return qs ? `/search?${qs}` : "/search";
}

export function SearchMobileFilters({
  query,
  selectedLanguage,
  selectedCategorySlug,
  selectedSort,
  categories,
}: SearchMobileFiltersProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const activeFilterCount =
    (selectedLanguage ? 1 : 0) + (selectedCategorySlug ? 1 : 0);

  return (
    <div className="mt-4 md:hidden">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-search-filters"
            onClick={() => setOpen((prev) => !prev)}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-sm border px-3 text-xs font-semibold transition-colors",
              open || activeFilterCount > 0
                ? "border-foreground bg-foreground text-background"
                : "border-rule-hairline bg-background text-foreground hover:bg-surface-elevated"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 ? (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-crimson px-1 text-[0.625rem] font-bold text-white tabular-nums">
                {activeFilterCount}
              </span>
            ) : null}
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-200",
                open && "rotate-180"
              )}
              aria-hidden="true"
            />
          </button>

          {activeFilterCount > 0 ? (
            <Link
              href={buildUrl({
                q: query,
                sort: selectedSort,
              })}
              className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-brand-crimson"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </Link>
          ) : null}
        </div>

        <label className="inline-flex items-center gap-1.5 text-xs">
          <span className="sr-only">Sort results</span>
          <select
            aria-label="Sort results"
            value={selectedSort}
            onChange={(e) => {
              router.push(
                buildUrl({
                  q: query,
                  category: selectedCategorySlug || undefined,
                  language: selectedLanguage,
                  sort: e.target.value,
                })
              );
            }}
            className="h-9 rounded-sm border border-rule-hairline bg-background px-2.5 text-xs font-semibold text-foreground outline-none focus-visible:border-ring"
          >
            <option value="latest">Latest</option>
            <option value="views">Most Viewed</option>
          </select>
        </label>
      </div>

      <div
        id="mobile-search-filters"
        className={cn(
          "grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out motion-reduce:transition-none",
          open
            ? "mt-3 grid-rows-[1fr] opacity-100"
            : "pointer-events-none invisible mt-0 grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-4 rounded-sm border border-rule-hairline bg-surface-paper p-3.5">
            <div className="space-y-2">
              <p className="text-[0.6875rem] font-bold uppercase tracking-[0.08em] text-ink-muted">
                Language
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { code: "", label: "All Languages" },
                  { code: "ne", label: "नेपाली" },
                  { code: "en", label: "English" },
                ].map((lang) => {
                  const active = (selectedLanguage ?? "") === lang.code;
                  return (
                    <Link
                      key={lang.label}
                      href={buildUrl({
                        q: query,
                        category: selectedCategorySlug || undefined,
                        language: lang.code || undefined,
                        sort: selectedSort,
                      })}
                      className={cn(
                        "rounded-sm border px-2.5 py-1 text-xs font-semibold transition-colors",
                        active
                          ? "border-foreground bg-foreground text-background"
                          : "border-rule-hairline bg-background text-ink-secondary hover:text-foreground"
                      )}
                    >
                      {lang.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            {categories.length > 0 ? (
              <div className="space-y-2 border-t border-rule-hairline pt-3">
                <p className="text-[0.6875rem] font-bold uppercase tracking-[0.08em] text-ink-muted">
                  Section
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <Link
                    href={buildUrl({
                      q: query,
                      language: selectedLanguage,
                      sort: selectedSort,
                    })}
                    className={cn(
                      "rounded-sm border px-2.5 py-1 text-xs font-semibold transition-colors",
                      !selectedCategorySlug
                        ? "border-brand-crimson bg-brand-crimson text-white"
                        : "border-rule-hairline bg-background text-ink-secondary hover:text-foreground"
                    )}
                  >
                    All Sections
                  </Link>
                  {categories.map((cat) => {
                    const active = selectedCategorySlug === cat.slug;
                    return (
                      <Link
                        key={cat.id}
                        href={buildUrl({
                          q: query,
                          category: cat.slug,
                          language: selectedLanguage,
                          sort: selectedSort,
                        })}
                        className={cn(
                          "rounded-sm border px-2.5 py-1 text-xs font-semibold transition-colors",
                          active
                            ? "border-brand-crimson bg-brand-crimson text-white"
                            : "border-rule-hairline bg-background text-ink-secondary hover:text-foreground"
                        )}
                      >
                        {cat.name}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
