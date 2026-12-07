import Link from "next/link";
import { cn } from "@/lib/utils";
import type { CategorySummary } from "@/types/editorial";

interface CategoryBadgeProps {
  category: CategorySummary;
  variant?: "kicker" | "pill" | "subtle";
  href?: string;
  className?: string;
}

export function CategoryBadge({
  category,
  variant = "kicker",
  href,
  className,
}: CategoryBadgeProps) {
  const targetHref = href ?? `/category/${category.slug}`;

  const classes = cn(
    "inline-flex items-center text-[0.6875rem] font-bold uppercase tracking-[0.08em] transition-colors",
    variant === "kicker" &&
      "text-brand-crimson hover:text-brand-crimson-dark",
    variant === "pill" &&
      "rounded-sm bg-brand-crimson px-2 py-0.5 text-white hover:bg-brand-crimson-dark",
    variant === "subtle" &&
      "rounded-sm border border-rule-hairline bg-surface-paper px-2 py-0.5 text-ink-secondary hover:border-foreground hover:text-foreground",
    className
  );

  return (
    <Link href={targetHref} className={classes}>
      {category.name}
    </Link>
  );
}
