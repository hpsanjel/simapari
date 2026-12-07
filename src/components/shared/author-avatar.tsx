import Image from "next/image";
import { isUnconfiguredExternalImage, isValidImageSrc } from "@/lib/images";
import { cn } from "@/lib/utils";

interface AuthorAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: "sm" | "md" | "lg";
  tone?: "neutral" | "navy";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AuthorAvatarProps["size"]>, string> = {
  sm: "h-10 w-10 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-16 w-16 text-lg",
};

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AuthorAvatar({
  name,
  avatarUrl,
  size = "sm",
  tone = "neutral",
  className,
}: AuthorAvatarProps) {
  if (isValidImageSrc(avatarUrl)) {
    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-full border border-rule-hairline",
          SIZE_CLASSES[size],
          className
        )}
      >
        <Image
          src={avatarUrl}
          alt={name}
          fill
          unoptimized={isUnconfiguredExternalImage(avatarUrl)}
          sizes="64px"
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full font-heading font-bold",
        tone === "navy"
          ? "bg-brand-navy text-white"
          : "border border-rule-hairline bg-surface-elevated text-foreground",
        SIZE_CLASSES[size],
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}
