import { describe, expect, it } from "vitest";

import {
  citationCopy,
  cleanCitationText,
  stripCitationTransportTokens,
} from "./citation-presentation";
import type { Citation } from "./types";

function citation(overrides: Partial<Citation> = {}): Citation {
  return {
    n: 1,
    kind: "internal",
    chunk_id: "chunk-1",
    heading: "Release notes",
    snippet: "This is only a search-hit source snippet; it must not become an event title or summary. Body follows.",
    score: 0.9,
    source_id: "source-1",
    source_name: "Project materials",
    ...overrides,
  };
}

describe("citation presentation", () => {
  it("uses only the first real event reference for an internal title and body", () => {
    expect(
      citationCopy(
        citation({
          event_refs: [
            {
              id: "event-1",
              title: "AI",
              content: "The product is ready and has entered public testing.",
              summary: "Event summary that must not be shown.",
            },
            {
              id: "event-2",
              title: "Second event that must not show by default",
              content: "Second event body.",
              summary: "Second event summary.",
            },
          ],
        }),
        1,
      ),
    ).toEqual({
      mode: "event",
      title: "AI",
      body: "The product is ready and has entered public testing.",
      meta: "",
    });
  });

  it("falls back to a neutral knowledge source and keeps heading/source as metadata", () => {
    const copy = citationCopy(citation(), 1);

    expect(copy).toEqual({
      mode: "source_only",
      title: "Knowledge source 1",
      body: "",
      meta: "Project materials · Section: Release notes",
    });
    expect(copy.title).not.toContain("search hit");
    expect(copy.body).not.toContain("search hit");
  });

  it("never treats a legacy internal summary or heading as event metadata", () => {
    const copy = citationCopy(
      citation({
        heading: "pdf",
        source_name: "pdf",
        summary: "Legacy client summary from first snippet sentence.",
        snippet: "Product intro for Zleap appliance. Body follows.",
      }),
      1,
    );

    expect(copy).toEqual({
      mode: "source_only",
      title: "Knowledge source 1",
      body: "",
      meta: "pdf",
    });
  });

  it("uses only explicit external title, summary, source and URL metadata", () => {
    expect(
      citationCopy(
        citation({
          kind: "external",
          title: "Official release notes",
          summary: "Official confirmation that a new version shipped.",
          source: "Example Research",
          url: "https://news.example.com/releases/1",
          heading: "Heading that must not be used",
          source_name: "source_name that must not be used",
          snippet: "Longer body snippet from an external tool.",
        }),
        1,
      ),
    ).toEqual({
      mode: "external",
      title: "Official release notes",
      body: "Official confirmation that a new version shipped.",
      meta: "Example Research · news.example.com",
    });
  });

  it("does not promote an external snippet when explicit title and summary are missing", () => {
    expect(
      citationCopy(
        citation({
          kind: "external",
          title: null,
          summary: undefined,
          source: null,
          url: "https://www.example.com/article",
          snippet: "Body that must not pose as external title or summary.",
        }),
        2,
      ),
    ).toEqual({
      mode: "external",
      title: "example.com",
      body: "",
      meta: "",
    });
  });

  it("cleans malformed citation tokens within fields without moving text between fields", () => {
    const copy = citationCopy(
      citation({
        event_refs: [
          {
            title: "## Official update □cite□turn17view2",
            content: "**Already released** □cite□turn17view4",
            summary: "Summary that must not be shown",
          },
        ],
        snippet: "`Full snippet` □cite□turn17view5",
      }),
      1,
    );

    expect(copy).toMatchObject({
      title: "Official update",
      body: "Already released",
    });
    expect(cleanCitationText("## Executive summary\n**Key conclusion** see [report](https://example.com).")).toBe(
      "Executive summary Key conclusion see report.",
    );
    expect(
      cleanCitationText(
        "Real source text \ue200cite\ue202turn8view5\ue202turn19view0\ue201 trailing content",
      ),
    ).toBe("Real source text trailing content");
    expect(
      stripCitationTransportTokens(
        "First paragraph \ue200cite\ue202turn8view5\ue201\n\nSecond paragraph **preserve source formatting**",
      ),
    ).toBe("First paragraph\n\nSecond paragraph **preserve source formatting**");
  });

  it("provides a stable source-only fallback when all metadata is empty", () => {
    expect(
      citationCopy(
        citation({ heading: "", source_name: null, snippet: "", n: 3 }),
        1,
      ),
    ).toEqual({
      mode: "source_only",
      title: "Knowledge source 3",
      body: "",
      meta: "",
    });
  });

  it("does not fall back to an event summary or source chunk when content is missing", () => {
    const copy = citationCopy(
      citation({
        snippet: "Retrieved chunk body",
        event_refs: [{ title: "Real item", summary: "Compressed summary" }],
      }),
      1,
    );

    expect(copy).toMatchObject({
      mode: "event",
      title: "Real item",
      body: "",
    });
  });
});
