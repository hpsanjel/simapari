"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SupportedLanguage } from "@/types";

interface LanguageSwitcherProps {
  currentLanguage?: SupportedLanguage;
  onChange?: (lang: SupportedLanguage) => void;
  persistPreference?: boolean;
  className?: string;
}

export function LanguageSwitcher({
  currentLanguage = "ne",
  onChange,
  persistPreference = false,
  className,
}: LanguageSwitcherProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [internalLanguage, setInternalLanguage] =
    useState<SupportedLanguage>(currentLanguage);
  const activeLanguage = onChange ? currentLanguage : internalLanguage;

  const options: { code: SupportedLanguage; label: string }[] = [
    { code: "ne", label: "नेपाली" },
    { code: "en", label: "EN" },
  ];

  const handleSelect = async (code: SupportedLanguage) => {
    if (onChange) {
      onChange(code);
      return;
    }

    setInternalLanguage(code);
    if (persistPreference) {
      try {
        await fetch("/api/preferences/language", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language: code }),
        });
        startTransition(() => {
          router.refresh();
        });
      } catch {
        // Keep optimistic UI state on network error
      }
    }
  };

  return (
    <div
      role="group"
      aria-label="Language selector"
      className={cn(
        "inline-flex items-center rounded-sm border border-rule-hairline bg-surface-paper p-0.5 text-xs",
        isPending && "opacity-70",
        className
      )}
    >
      <Globe className="mx-1.5 h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
      {options.map((option) => {
        const isActive = option.code === activeLanguage;
        return (
          <button
            key={option.code}
            type="button"
            disabled={isPending}
            onClick={() => void handleSelect(option.code)}
            aria-pressed={isActive}
            className={cn(
              "rounded-[2px] px-2 py-1 font-semibold transition-colors",
              isActive
                ? "bg-brand-crimson text-white"
                : "text-ink-secondary hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
