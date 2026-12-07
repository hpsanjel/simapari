import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EditorialGridProps {
  main: ReactNode;
  sidebar?: ReactNode;
  sidebarPosition?: "right" | "left";
  className?: string;
}

export function EditorialGrid({
  main,
  sidebar,
  sidebarPosition = "right",
  className,
}: EditorialGridProps) {
  if (!sidebar) {
    return <div className={cn("w-full", className)}>{main}</div>;
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-8 lg:grid-cols-12",
        className
      )}
    >
      <div
        className={cn(
          "min-w-0 lg:col-span-8",
          sidebarPosition === "left" && "lg:order-2"
        )}
      >
        {main}
      </div>
      <aside
        className={cn(
          "min-w-0 lg:col-span-4",
          sidebarPosition === "left"
            ? "lg:order-1 lg:border-r lg:border-rule-hairline lg:pr-6"
            : "lg:border-l lg:border-rule-hairline lg:pl-6"
        )}
      >
        {sidebar}
      </aside>
    </div>
  );
}
