import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { isUnconfiguredExternalImage, isValidImageSrc } from "@/lib/images";
import type { TipTapNode } from "@/features/articles/types/public-article.types";

function isSafeHref(raw: unknown): raw is string {
  if (typeof raw !== "string" || raw.trim().length === 0) {
    return false;
  }
  const trimmed = raw.trim();
  if (trimmed.startsWith("/")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function renderTextWithMarks(node: TipTapNode, key: string): ReactNode {
  let content: ReactNode = node.text ?? "";

  for (const mark of node.marks ?? []) {
    if (mark.type === "bold") {
      content = <strong key={`${key}-b`}>{content}</strong>;
    } else if (mark.type === "italic") {
      content = <em key={`${key}-i`}>{content}</em>;
    } else if (mark.type === "underline") {
      content = (
        <span key={`${key}-u`} className="underline underline-offset-4">
          {content}
        </span>
      );
    } else if (mark.type === "code") {
      content = (
        <code
          key={`${key}-c`}
          className="rounded-sm bg-surface-elevated px-1.5 py-0.5 font-mono text-[0.9em]"
        >
          {content}
        </code>
      );
    } else if (mark.type === "link" && isSafeHref(mark.attrs?.href)) {
      const href = mark.attrs.href;
      const isExternal = href.startsWith("http");
      content = isExternal ? (
        <a
          key={`${key}-a`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-brand-crimson underline underline-offset-4 hover:text-brand-crimson-dark"
        >
          {content}
        </a>
      ) : (
        <Link
          key={`${key}-a`}
          href={href}
          className="font-medium text-brand-crimson underline underline-offset-4 hover:text-brand-crimson-dark"
        >
          {content}
        </Link>
      );
    }
  }

  return content;
}

function renderNode(node: TipTapNode, key: string): ReactNode {
  const children = (node.content ?? []).map((child, idx) =>
    renderNode(child, `${key}-${idx}`)
  );

  switch (node.type) {
    case "doc":
      return <>{children}</>;

    case "text":
      return renderTextWithMarks(node, key);

    case "hardBreak":
      return <br key={key} />;

    case "horizontalRule":
      return <hr key={key} className="my-8 border-rule-hairline" />;

    case "paragraph":
      return (
        <p key={key} className="my-4 text-base leading-[1.8] text-foreground/95 sm:text-[1.0625rem]">
          {children.length > 0 ? children : <br />}
        </p>
      );

    case "heading": {
      const level = Number(node.attrs?.level ?? 2);
      if (level <= 2) {
        return (
          <h2
            key={key}
            className="mt-8 mb-3 font-heading text-2xl font-bold tracking-tight text-foreground"
          >
            {children}
          </h2>
        );
      }
      if (level === 3) {
        return (
          <h3
            key={key}
            className="mt-6 mb-2.5 font-heading text-xl font-bold text-foreground"
          >
            {children}
          </h3>
        );
      }
      return (
        <h4
          key={key}
          className="mt-5 mb-2 font-heading text-lg font-semibold text-foreground"
        >
          {children}
        </h4>
      );
    }

    case "blockquote":
      return (
        <blockquote
          key={key}
          className="my-6 border-l-4 border-brand-crimson bg-surface-paper px-5 py-3.5 font-heading text-lg italic text-foreground"
        >
          {children}
        </blockquote>
      );

    case "bulletList":
      return (
        <ul key={key} className="my-4 list-disc space-y-2 pl-6 text-base leading-relaxed">
          {children}
        </ul>
      );

    case "orderedList":
      return (
        <ol key={key} className="my-4 list-decimal space-y-2 pl-6 text-base leading-relaxed">
          {children}
        </ol>
      );

    case "listItem":
      return <li key={key}>{children}</li>;

    case "image": {
      const src = typeof node.attrs?.src === "string" ? node.attrs.src : "";
      if (!isValidImageSrc(src)) return null;
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      const caption =
        typeof node.attrs?.title === "string" ? node.attrs.title : undefined;

      return (
        <figure key={key} className="my-7">
          <div className="relative aspect-video w-full overflow-hidden rounded-sm bg-surface-elevated">
            <Image
              src={src}
              alt={alt}
              fill
              unoptimized={isUnconfiguredExternalImage(src)}
              sizes="(max-width: 780px) 100vw, 780px"
              className="object-cover"
            />
          </div>
          {caption ? (
            <figcaption className="mt-2 text-xs text-ink-muted">
              {caption}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    case "table":
      return (
        <div key={key} className="my-6 overflow-x-auto">
          <table className="w-full border-collapse border border-rule-hairline text-sm">
            <tbody>{children}</tbody>
          </table>
        </div>
      );

    case "tableRow":
      return (
        <tr key={key} className="border-b border-rule-hairline">
          {children}
        </tr>
      );

    case "tableHeader":
      return (
        <th
          key={key}
          className="border border-rule-hairline bg-surface-paper px-3 py-2 text-left font-semibold"
        >
          {children}
        </th>
      );

    case "tableCell":
      return (
        <td key={key} className="border border-rule-hairline px-3 py-2">
          {children}
        </td>
      );

    default:
      return children.length > 0 ? <div key={key}>{children}</div> : null;
  }
}

interface RichTextRendererProps {
  document: TipTapNode;
  className?: string;
}

export function RichTextRenderer({ document, className }: RichTextRendererProps) {
  return (
    <div className={className}>
      {renderNode(document, "tiptap-root")}
    </div>
  );
}
