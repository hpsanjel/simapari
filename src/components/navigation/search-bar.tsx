import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

interface SearchBarProps {
  defaultQuery?: string;
  placeholder?: string;
  className?: string;
}

export function SearchBar({
  defaultQuery = "",
  placeholder = "Search news, topics, authors...",
  className,
}: SearchBarProps) {
  return (
    <form
      action="/search"
      method="GET"
      role="search"
      className={cn("flex min-w-0 w-full max-w-sm items-center gap-1.5", className)}
    >
      <Input
        type="search"
        name="q"
        defaultValue={defaultQuery}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 rounded-sm border-rule-hairline bg-background text-sm"
      />
      <button
        type="submit"
        aria-label="Search"
        className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-sm bg-foreground px-3 text-xs font-semibold text-background transition-colors hover:bg-brand-crimson"
      >
        <Search className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Search</span>
      </button>
    </form>
  );
}
