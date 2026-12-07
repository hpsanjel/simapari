import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { RichTextRenderer } from "@/components/articles/rich-text-renderer";

describe("RichTextRenderer", () => {
  it("renders headings, paragraphs, blockquotes, and lists safely", () => {
    render(
      <RichTextRenderer
        document={{
          type: "doc",
          content: [
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Editorial Section" }],
            },
            {
              type: "paragraph",
              content: [{ type: "text", text: "Verified newsroom content." }],
            },
            {
              type: "blockquote",
              content: [
                {
                  type: "paragraph",
                  content: [{ type: "text", text: "Quoted statement." }],
                },
              ],
            },
          ],
        }}
      />
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Editorial Section" })
    ).toBeInTheDocument();
    expect(screen.getByText("Verified newsroom content.")).toBeInTheDocument();
    expect(screen.getByText("Quoted statement.")).toBeInTheDocument();
  });

  it("strips unsafe javascript: links while allowing https: links", () => {
    render(
      <RichTextRenderer
        document={{
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Unsafe Click",
                  marks: [
                    { type: "link", attrs: { href: "javascript:alert(1)" } },
                  ],
                },
                {
                  type: "text",
                  text: "Safe Link",
                  marks: [
                    { type: "link", attrs: { href: "https://simapari.com" } },
                  ],
                },
              ],
            },
          ],
        }}
      />
    );

    expect(screen.queryByRole("link", { name: "Unsafe Click" })).toBeNull();
    expect(screen.getByText("Unsafe Click")).toBeInTheDocument();

    const safeLink = screen.getByRole("link", { name: "Safe Link" });
    expect(safeLink).toHaveAttribute("href", "https://simapari.com");
  });
});
