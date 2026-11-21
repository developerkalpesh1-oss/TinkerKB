import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";

import messages from "@/messages/en-US.json";
import type { Source } from "@/lib/types";
import { loadKnowledgeWorkspace, SourceRow } from "./knowledge-workspace";

const source: Source = {
  id: "3fe9533639544615bc732d8d7a8f648e",
  name: "AI",
  description: "Test source",
  source_type: "document",
  connector_kind: "file_upload",
  status: "active",
  document_count: 2,
  chunk_count: 2,
  event_count: 4,
  created_at: "2026-07-27T12:00:00Z",
  updated_at: "2026-07-27T12:00:00Z",
};

describe("knowledge source row", () => {
  it("reuses the session sources cache when the normal source list is entered", async () => {
    const calls: string[] = [];

    await loadKnowledgeWorkspace("normal", {
      ensureLoaded: async () => { calls.push("ensure"); },
      refresh: async () => { calls.push("refresh"); },
    });

    expect(calls).toEqual(["ensure"]);
  });

  it("keeps the compact workspace lazy until it is explicitly refreshed", async () => {
    const calls: string[] = [];

    await loadKnowledgeWorkspace("compact", {
      ensureLoaded: async () => { calls.push("ensure"); },
      refresh: async () => { calls.push("refresh"); },
    });

    expect(calls).toEqual(["ensure"]);
  });

  it("exposes a source id copy control outside its navigation link", () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider
        locale="en-US"
        timeZone="UTC"
        messages={messages}
      >
        <SourceRow source={source} first />
      </NextIntlClientProvider>,
    );

    const navigationEnd = html.indexOf("</a>");
    const copyButton = html.indexOf('aria-label="Copy source ID"');

    expect(html).toContain("Source ID");
    expect(html).toContain(
      'title="3fe9533639544615bc732d8d7a8f648e"',
    );
    expect(navigationEnd).toBeGreaterThanOrEqual(0);
    expect(copyButton).toBeGreaterThan(navigationEnd);
  });
});
