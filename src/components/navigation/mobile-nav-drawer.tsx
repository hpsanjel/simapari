"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/config/navigation";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Input } from "@/components/ui/input";

interface MobileNavDrawerProps {
  items: readonly NavItem[];
  className?: string;
}

export function MobileNavDrawer({ items, className }: MobileNavDrawerProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className={cn("lg:hidden", className)}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={open}
        aria-controls="simapari-mobile-drawer"
        className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-rule-hairline bg-background text-foreground transition-colors hover:bg-surface-elevated"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      {open ? (
        <div
          id="simapari-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex"
        >
          <div
            className="fixed inset-0 bg-black/45"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col border-r border-rule-hairline bg-background p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-rule-hairline pb-4">
              <BrandLogo variant="compact" href="/" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-ink-secondary hover:bg-surface-elevated hover:text-foreground"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form
              action="/search"
              method="GET"
              role="search"
              className="mt-4 flex items-center gap-2"
              onSubmit={() => setOpen(false)}
            >
              <Input
                type="search"
                name="q"
                placeholder="Search news..."
                aria-label="Search news"
                className="h-9"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-brand-crimson text-white hover:bg-brand-crimson-dark"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <nav aria-label="Mobile sections" className="mt-5 flex-1 overflow-y-auto">
              <ul className="divide-y divide-rule-hairline">
                {items.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="block py-3 text-base font-semibold text-foreground transition-colors hover:text-brand-crimson"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      ) : null}
    </div>
  );
}
