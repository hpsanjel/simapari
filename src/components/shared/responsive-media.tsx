import Image from "next/image";
import { Newspaper } from "lucide-react";
import { isUnconfiguredExternalImage, isValidImageSrc } from "@/lib/images";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/editorial";

interface ResponsiveMediaProps {
  media?: MediaAsset;
  fallbackTitle: string;
  aspect?: "hero" | "landscape" | "card" | "square" | "video";
  priority?: boolean;
  sizes?: string;
  className?: string;
  imageClassName?: string;
}

const ASPECT_CLASS_MAP: Record<NonNullable<ResponsiveMediaProps["aspect"]>, string> = {
  hero: "aspect-video",
  landscape: "aspect-[16/10]",
  card: "aspect-[3/2]",
  square: "aspect-square",
  video: "aspect-video",
};

export function ResponsiveMedia({
  media,
  fallbackTitle,
  aspect = "card",
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  className,
  imageClassName,
}: ResponsiveMediaProps) {
  const imageUrl = isValidImageSrc(media?.url) ? media.url : null;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-sm bg-surface-elevated",
        ASPECT_CLASS_MAP[aspect],
        className
      )}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={media?.alt || fallbackTitle}
          fill
          priority={priority}
          unoptimized={isUnconfiguredExternalImage(imageUrl)}
          sizes={sizes}
          className={cn(
            "object-cover transition-transform duration-300 group-hover:scale-[1.02]",
            imageClassName
          )}
        />
      ) : (
        <div
          aria-label={fallbackTitle}
          className="flex h-full w-full flex-col items-center justify-center gap-2 border border-rule-hairline bg-surface-paper p-4 text-ink-muted"
        >
          <Newspaper className="h-6 w-6 opacity-50" aria-hidden="true" />
          <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em]">
            Simapari
          </span>
        </div>
      )}
    </div>
  );
}
