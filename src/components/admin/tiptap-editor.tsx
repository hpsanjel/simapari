"use client";

import { useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import {
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from "@tiptap/extension-table";
import Placeholder from "@tiptap/extension-placeholder";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo,
  Table as TableIcon,
  Underline as UnderlineIcon,
  Undo,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TipTapEditorProps {
  value: Record<string, unknown>;
  onChange: (doc: Record<string, unknown>) => void;
}

export function TipTapEditor({ value, onChange }: TipTapEditorProps) {
  const [uploadingImage, setUploadingImage] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
          HTMLAttributes: {
            class: "text-brand-crimson underline underline-offset-4",
          },
        },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: "my-4 max-h-[420px] w-auto rounded-sm border border-border",
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Table.configure({
        resizable: false,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({
        placeholder: "Write the story body here...",
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          "min-h-[340px] max-w-none px-4 py-3 text-base leading-relaxed focus:outline-none [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:font-heading [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:font-heading [&_h3]:text-xl [&_h3]:font-bold [&_p]:my-3 [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-brand-crimson [&_blockquote]:bg-surface-paper [&_blockquote]:px-4 [&_blockquote]:py-2 [&_blockquote]:italic [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:bg-surface-paper [&_th]:p-2 [&_td]:border [&_td]:border-border [&_td]:p-2",
      },
    },
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getJSON() as Record<string, unknown>);
    },
  });

  if (!editor) {
    return (
      <div className="min-h-[390px] rounded-sm border border-border bg-background p-4 text-sm text-ink-muted">
        Loading editor...
      </div>
    );
  }

  const handleSetLink = () => {
    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Enter link URL (https://... or /...)", previousUrl || "https://");
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };

  const handleImageUpload = async (file: File) => {
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "articles/content");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = (await res.json()) as {
        success: boolean;
        data?: { media: { url: string; alt: string } };
      };
      if (json.success && json.data?.media.url) {
        const caption = window.prompt("Optional image caption:", "") || undefined;
        editor
          .chain()
          .focus()
          .setImage({
            src: json.data.media.url,
            alt: json.data.media.alt || file.name,
            title: caption,
          })
          .run();
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const toolbarBtn = (
    active: boolean,
    label: string,
    onClick: () => void,
    icon: React.ReactNode,
    disabled = false
  ) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-sm text-sm transition-colors disabled:opacity-40",
        active
          ? "bg-brand-crimson text-white"
          : "text-foreground hover:bg-surface-elevated"
      )}
    >
      {icon}
    </button>
  );

  return (
    <div className="overflow-hidden rounded-sm border border-border bg-background">
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-surface-paper p-2">
        {toolbarBtn(
          false,
          "Undo",
          () => editor.chain().focus().undo().run(),
          <Undo className="h-4 w-4" />,
          !editor.can().undo()
        )}
        {toolbarBtn(
          false,
          "Redo",
          () => editor.chain().focus().redo().run(),
          <Redo className="h-4 w-4" />,
          !editor.can().redo()
        )}

        <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

        {toolbarBtn(
          editor.isActive("heading", { level: 2 }),
          "Heading 2",
          () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
          <Heading2 className="h-4 w-4" />
        )}
        {toolbarBtn(
          editor.isActive("heading", { level: 3 }),
          "Heading 3",
          () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
          <Heading3 className="h-4 w-4" />
        )}

        <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

        {toolbarBtn(
          editor.isActive("bold"),
          "Bold",
          () => editor.chain().focus().toggleBold().run(),
          <Bold className="h-4 w-4" />
        )}
        {toolbarBtn(
          editor.isActive("italic"),
          "Italic",
          () => editor.chain().focus().toggleItalic().run(),
          <Italic className="h-4 w-4" />
        )}
        {toolbarBtn(
          editor.isActive("underline"),
          "Underline",
          () => editor.chain().focus().toggleUnderline().run(),
          <UnderlineIcon className="h-4 w-4" />
        )}
        {toolbarBtn(
          editor.isActive("link"),
          "Insert Link",
          handleSetLink,
          <LinkIcon className="h-4 w-4" />
        )}

        <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

        {toolbarBtn(
          editor.isActive("bulletList"),
          "Bullet List",
          () => editor.chain().focus().toggleBulletList().run(),
          <List className="h-4 w-4" />
        )}
        {toolbarBtn(
          editor.isActive("orderedList"),
          "Ordered List",
          () => editor.chain().focus().toggleOrderedList().run(),
          <ListOrdered className="h-4 w-4" />
        )}
        {toolbarBtn(
          editor.isActive("blockquote"),
          "Blockquote",
          () => editor.chain().focus().toggleBlockquote().run(),
          <Quote className="h-4 w-4" />
        )}

        <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

        {toolbarBtn(
          editor.isActive({ textAlign: "left" }),
          "Align Left",
          () => editor.chain().focus().setTextAlign("left").run(),
          <AlignLeft className="h-4 w-4" />
        )}
        {toolbarBtn(
          editor.isActive({ textAlign: "center" }),
          "Align Center",
          () => editor.chain().focus().setTextAlign("center").run(),
          <AlignCenter className="h-4 w-4" />
        )}
        {toolbarBtn(
          editor.isActive({ textAlign: "right" }),
          "Align Right",
          () => editor.chain().focus().setTextAlign("right").run(),
          <AlignRight className="h-4 w-4" />
        )}

        <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

        <label
          title={uploadingImage ? "Uploading..." : "Insert Image"}
          aria-label={uploadingImage ? "Uploading..." : "Insert Image"}
          className={cn(
            "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-sm text-foreground transition-colors hover:bg-surface-elevated",
            uploadingImage && "pointer-events-none opacity-40"
          )}
        >
          <ImagePlus className="h-4 w-4" />
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            className="sr-only"
            disabled={uploadingImage}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void handleImageUpload(file);
                e.target.value = "";
              }
            }}
          />
        </label>
        {toolbarBtn(
          editor.isActive("table"),
          "Insert Table",
          () =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run(),
          <TableIcon className="h-4 w-4" />
        )}
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}
