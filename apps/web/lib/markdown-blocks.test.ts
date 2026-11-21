import { describe, expect, it } from "vitest";

import { splitMarkdownBlocks } from "./markdown-blocks";

/** Shared invariant for all cases: joined blocks equal the original text. */
function expectLossless(text: string) {
  expect(splitMarkdownBlocks(text).join("")).toBe(text);
}

describe("splitMarkdownBlocks", () => {
  it("returns [] for empty input", () => {
    expect(splitMarkdownBlocks("")).toEqual([]);
  });

  it("keeps a single short paragraph as one block", () => {
    const text = "just one paragraph";
    expect(splitMarkdownBlocks(text)).toEqual([text]);
  });

  it("splits paragraphs at blank lines when large enough", () => {
    const para = "x".repeat(3000);
    const text = `${para}\n\n${para}\n\n${para}`;
    const blocks = splitMarkdownBlocks(text);
    expect(blocks.length).toBeGreaterThan(1);
    expectLossless(text);
  });

  it("never splits inside a fenced code block", () => {
    const bigCode = Array.from({ length: 200 }, (_, i) => `line ${i}`).join("\n");
    const text = `intro\n\n\`\`\`js\n${bigCode}\n\`\`\`\n\noutro`;
    const blocks = splitMarkdownBlocks(text);
    // Fence open/close must live in the same block.
    const fenceBlock = blocks.find((b) => b.includes("```js"));
    expect(fenceBlock).toBeDefined();
    expect((fenceBlock!.match(/```/g) ?? []).length).toBe(2);
    expectLossless(text);
  });

  it("treats ~~~ fences the same way", () => {
    const bigCode = "row\n".repeat(500);
    const text = `a\n\n~~~\n${bigCode}~~~\n\nb`;
    const fenceBlock = splitMarkdownBlocks(text).find((b) => b.includes("~~~"));
    expect(fenceBlock).toBeDefined();
    expect((fenceBlock!.match(/~~~/g) ?? []).length).toBe(2);
    expectLossless(text);
  });

  it("never splits a display-math fence across blocks", () => {
    const text = `${"x".repeat(4985)}\n\n$$\n\\frac{1}{n + 1}\n\n+ z + 1\n$$\n\n${"tail ".repeat(50)}`;
    const blocks = splitMarkdownBlocks(text);
    const formulaBlock = blocks.find((block) => block.includes("\\frac{1}"));

    expect(blocks.length).toBeGreaterThan(1);
    expect(formulaBlock).toContain("+ z + 1");
    expect((formulaBlock!.match(/\$\$/g) ?? []).length).toBe(2);
    expectLossless(text);
  });

  it("keeps longer remark-math dollar fences intact", () => {
    const text = `${"x".repeat(4988)}\n\n$$$\na + b\n\n+ c\n$$$\n\n${"tail ".repeat(50)}`;
    const blocks = splitMarkdownBlocks(text);
    const formulaBlock = blocks.find((block) => block.includes("a + b"));

    expect(blocks.length).toBeGreaterThan(1);
    expect(formulaBlock).toContain("+ c");
    expect((formulaBlock!.match(/\$\$\$/g) ?? []).length).toBe(2);
    expectLossless(text);
  });

  it("accepts a closing math fence longer than its opening fence", () => {
    const text = `$$$\na\n$$$$\n\n${"x".repeat(4988)}\n\n$$$\nb\n\n+ c\n$$$\n\n${"tail ".repeat(50)}`;
    const blocks = splitMarkdownBlocks(text);
    const secondFormulaBlock = blocks.find((block) => block.includes("\nb\n"));

    expect(blocks.length).toBeGreaterThan(1);
    expect(secondFormulaBlock).toContain("$$$\nb");
    expect(secondFormulaBlock).toContain("+ c");
    expectLossless(text);
  });

  it("never splits a bracket display-math fence across blocks", () => {
    const text = `${"x".repeat(4985)}\n\n\\[\n\\frac{1}{n + 1}\n\n+ z + 1\n\\]\n\n${"tail ".repeat(50)}`;
    const blocks = splitMarkdownBlocks(text);
    const formulaBlock = blocks.find((block) => block.includes("\\frac{1}"));

    expect(blocks.length).toBeGreaterThan(1);
    expect(formulaBlock).toContain("+ z + 1");
    expect(formulaBlock).toContain("\\[");
    expect(formulaBlock).toContain("\\]");
    expectLossless(text);
  });

  it("does not split a large table across blocks", () => {
    const header = "| a | b |\n| --- | --- |\n";
    const rows = Array.from({ length: 400 }, (_, i) => `| ${i} | v${i} |`).join("\n");
    const text = `# Title\n\n${header}${rows}\n\ntail`;
    const blocks = splitMarkdownBlocks(text);
    const tableBlock = blocks.find((b) => b.includes("| --- |"));
    expect(tableBlock).toBeDefined();
    // All table rows stay in one block (not split by TARGET window).
    expect((tableBlock!.match(/^\s{0,3}\|/gm) ?? []).length).toBe(402);
    expectLossless(text);
  });

  it("starts a new block at a heading", () => {
    const filler = "y".repeat(300);
    const text = `${filler}\n\n# Heading\n\nafter`;
    const blocks = splitMarkdownBlocks(text);
    const headingBlock = blocks.find((b) => b.trimStart().startsWith("# Heading"));
    expect(headingBlock).toBeDefined();
    // Content before a heading is not merged into the heading block.
    expect(headingBlock!.startsWith(filler)).toBe(false);
    expectLossless(text);
  });

  it("produces a reasonable block count for very large input", () => {
    const para = "z".repeat(1800);
    const text = Array.from({ length: 100 }, () => para).join("\n\n");
    const blocks = splitMarkdownBlocks(text);
    expect(blocks.length).toBeGreaterThan(10);
    expect(blocks.length).toBeLessThan(text.length); // chunked, not character-by-character
    expectLossless(text);
  });
});
