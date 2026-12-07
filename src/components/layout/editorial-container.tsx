import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EditorialContainerProps {
  children: ReactNode;
  width?: "default" | "narrow" | "wide";
  as?: ElementType;
  className?: string;
}

const WIDTH_CLASSES: Record<NonNullable<EditorialContainerProps["width"]>, string> = {
  narrow: "max-w-[780px]",
  default: "max-w-[1320px]",
  wide: "max-w-[1440px]",
};

export function EditorialContainer({
  children,
  width = "default",
  as: Component = "div",
  className,
}: EditorialContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        WIDTH_CLASSES[width],
        className
      )}
    >
      {children}
    </Component>
  );
}
