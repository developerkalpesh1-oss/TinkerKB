/**
 * Split a Markdown document into blocks for chunked rendering (large-file performance).
 *
 * Goal: break on top-level blank lines without splitting cross-line structures — code fences (``` / ~~~),
 * display math fences ($$), and contiguous table rows — otherwise per-block parsing breaks. Small units merge
 * toward ~TARGET characters to limit block count; ATX headings (`#`) prefer a new block for natural section edges.
 *
 * Invariant: blocks.join("") === original text (no loss or edits); only split boundaries are inserted.
 */

// ~5000 characters per block: fewer blocks reduce scroll jank from content-visibility boundaries,
// while each block stays within a single-frame parse budget.
const TARGET_CHARS = 5000;

const FENCE_RE = /^\s{0,3}(`{3,}|~{3,})/;
const DISPLAY_MATH_FENCE_RE = /^\s{0,3}(\${2,})\s*$/;
const BRACKET_DISPLAY_MATH_FENCE_RE = /^\s{0,3}\\([\[\]])\s*$/;
const HEADING_RE = /^\s{0,3}#{1,6}\s/;
const TABLE_ROW_RE = /^\s{0,3}\|/;

/** Whether a line opens/closes a code fence; returns the fence marker (``` or ~~~) or null. */
function fenceMarker(line: string): string | null {
  const match = FENCE_RE.exec(line);
  return match ? match[1][0] : null;
}

/** Whether a line is a display-math fence; returns the full dollar marker ($$, $$$, etc.). */
function displayMathFenceMarker(line: string): string | null {
  const match = DISPLAY_MATH_FENCE_RE.exec(line);
  return match ? match[1] : null;
}

function bracketDisplayMathFenceMarker(line: string): "[" | "]" | null {
  const match = BRACKET_DISPLAY_MATH_FENCE_RE.exec(line);
  return match?.[1] === "[" || match?.[1] === "]" ? match[1] : null;
}

/**
 * Split source text into atomic paragraph units, each keeping its trailing newline.
 * Fences and tables are indivisible. Joining units reproduces the original text exactly.
 */
function toParagraphs(text: string): string[] {
  const lines = text.split("\n");
  const units: string[] = [];
  let current: string[] = [];
  let fence: string | null = null; // Open fence marker (null when outside a fence)
  let displayMathFence: string | null = null;
  let bracketDisplayMath = false;

  const flush = () => {
    if (current.length) {
      // Each entry includes its newline (withNl); join with "" to restore the original.
      units.push(current.join(""));
      current = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isLast = i === lines.length - 1;
    const withNl = isLast ? line : `${line}\n`;

    if (fence) {
      // Inside a fence: accumulate until a matching close marker.
      current.push(withNl);
      const marker = fenceMarker(line);
      if (marker && marker === fence) fence = null;
      continue;
    }

    if (displayMathFence) {
      current.push(withNl);
      const closingMathFence = displayMathFenceMarker(line);
      if (closingMathFence && closingMathFence.length >= displayMathFence.length) {
        displayMathFence = null;
      }
      continue;
    }

    if (bracketDisplayMath) {
      current.push(withNl);
      if (bracketDisplayMathFenceMarker(line) === "]") bracketDisplayMath = false;
      continue;
    }

    const openMarker = fenceMarker(line);
    if (openMarker) {
      // Mid-paragraph fence open: flush the paragraph, then enter the fence.
      flush();
      current.push(withNl);
      fence = openMarker;
      continue;
    }

    const mathFenceMarker = displayMathFenceMarker(line);
    if (mathFenceMarker) {
      current.push(withNl);
      displayMathFence = mathFenceMarker;
      continue;
    }

    if (bracketDisplayMathFenceMarker(line) === "[") {
      current.push(withNl);
      bracketDisplayMath = true;
      continue;
    }

    if (line.trim() === "") {
      // Blank line ends a paragraph: append the line, then flush.
      current.push(withNl);
      flush();
      continue;
    }

    current.push(withNl);
  }
  flush();
  return units;
}

/** Whether a unit starts with a heading (heading-priority block split). */
function startsWithHeading(unit: string): boolean {
  const firstLine = unit.split("\n", 1)[0] ?? "";
  return HEADING_RE.test(firstLine);
}

/** Whether a unit is a table fragment (has table rows) — avoids merging with neighbors and breaking tables. */
function looksLikeTable(unit: string): boolean {
  return unit.split("\n").some((line) => TABLE_ROW_RE.test(line));
}

/**
 * Split markdown into blocks. Empty input returns []; otherwise at least one block.
 * Guarantees result.join("") === text.
 */
export function splitMarkdownBlocks(text: string): string[] {
  if (!text) return [];
  const paragraphs = toParagraphs(text);
  if (paragraphs.length <= 1) return paragraphs;

  const blocks: string[] = [];
  let buffer = "";

  for (const unit of paragraphs) {
    const heading = startsWithHeading(unit);
    // Heading priority: flush the buffered block first.
    if (heading && buffer) {
      blocks.push(buffer);
      buffer = "";
    }
    buffer += unit;
    // Flush at target size; never split mid-table (table units are already complete).
    if (buffer.length >= TARGET_CHARS && !looksLikeTable(unit)) {
      blocks.push(buffer);
      buffer = "";
    }
  }
  if (buffer) blocks.push(buffer);
  return blocks;
}
