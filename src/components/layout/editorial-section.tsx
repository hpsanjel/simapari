import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  href?: string;
  actionLabel?: string;
  accent?: "crimson" | "navy" | "ink";
  className?: string;
}

const ACCENT_BORDER: Record<NonNullable<SectionHeaderProps["accent"]>, string> = {
  crimson: "border-brand-crimson",
  navy: "border-brand-navy",
  ink: "border-rule-strong",
};

export function SectionHeader({
  title,
  subtitle,
  href,
  actionLabel = "View all",
  accent = "crimson",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-end justify-between gap-4 border-b border-rule-hairline pb-2.5",
        className
      )}
    >
      <div className={cn("border-l-4 pl-3", ACCENT_BORDER[accent])}>
        <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
        ) : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-1 text-xs font-semibold uppercase tracking-[0.06em] text-brand-crimson transition-colors hover:text-brand-crimson-dark"
        >
          <span>{actionLabel}</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      ) : null}
    </div>
  );
}

interface EditorialSectionProps {
  children: ReactNode;
  surface?: "default" | "paper";
  spacing?: "compact" | "default" | "spacious";
  topRule?: boolean;
  className?: string;
  id?: string;
}

const SPACING_CLASSES: Record<NonNullable<EditorialSectionProps["spacing"]>, string> = {
  compact: "py-6",
  default: "py-8 sm:py-10",
  spacious: "py-10 sm:py-14",
};

export function EditorialSection({
  children,
  surface = "default",
  spacing = "default",
  topRule = false,
  className,
  id,
}: EditorialSectionProps) {
  return (
    <section
      id={id}
      className={cn(
        SPACING_CLASSES[spacing],
        surface === "paper" && "border-y border-rule-hairline bg-surface-paper",
        topRule && "border-t-2 border-rule-strong",
        className
      )}
    >
      {children}
    </section>
  );
}
