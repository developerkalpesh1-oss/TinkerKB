import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";

import messages from "@/messages/en-US.json";
import type { Doc } from "@/lib/types";
import { DocumentPreview } from "./detail-panel";

const importedPdf: Doc = {
  id: "doc-1",
  source_id: "source-1",
  filename: "technical-report.pdf",
  content_type: "application/pdf",
  size_bytes: 123,
  status: "ready",
  has_publication: true,
  chunk_count: 3,
  event_count: 2,
  progress: 100,
  token_usage: 0,
  error: null,
  original_file_available: false,
  created_at: "2026-08-12T00:00:00Z",
  updated_at: "2026-08-12T00:00:00Z",
};

describe("OCTX document preview", () => {
  it("explains why the original PDF is unavailable and offers parsed content", () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="en-US" timeZone="UTC" messages={messages}>
        <DocumentPreview doc={importedPdf} />
      </NextIntlClientProvider>,
    );

    expect(html).toContain("imported from an OCTX package");
    expect(html).toContain("not the original PDF bytes");
    expect(html).toContain("View parsed content");
    expect(html).not.toContain(">Download</button>");
  });
});
