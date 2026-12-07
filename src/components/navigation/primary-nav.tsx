"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/config/navigation";

interface PrimaryNavProps {
  items: readonly NavItem[];
  className?: string;
}

export function PrimaryNav({ items, className }: PrimaryNavProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary categories"
      className={cn(
        "flex items-center gap-1 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className
      )}
    >
      {items.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.slug}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "shrink-0 border-b-2 px-3 py-2 text-sm font-semibold tracking-tight transition-colors whitespace-nowrap",
              isActive
                ? "border-brand-crimson text-brand-crimson"
                : "border-transparent text-foreground hover:border-rule-hairline hover:text-brand-crimson"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
