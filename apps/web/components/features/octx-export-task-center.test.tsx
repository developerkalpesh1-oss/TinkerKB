import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";

import messages from "@/messages/en-US.json";
import type { PersistedOctxExportTask } from "@/lib/octx-export-tasks";
import type { OctxTransfer } from "@/lib/types";
import { OctxExportTaskList } from "@/components/features/octx-export-task-center";

function task(
  id: string,
  status: OctxTransfer["status"],
  progress: number,
  error: OctxTransfer["error"] = null,
  progressDetail?: OctxTransfer["progress_detail"],
): PersistedOctxExportTask {
  return {
    transferId: id,
    sourceId: "source-1",
    sourceName: "Product manual",
    filenameHint: "manual",
    autoDownloaded: status === "ready",
    createdAt: "2026-08-11T01:00:00Z",
    transfer: {
      id,
      direction: "export",
      status,
      progress,
      asset: null,
      release: status === "ready" ? { id: "r", version: "1.0.0", package_digest: "d" } : null,
      target_source_id: "source-1",
      installation_id: null,
      allowed_actions: [],
      decision_token: null,
      conflicts: [],
      excluded_documents: [],
      record_counts: {},
      capabilities: {},
      progress_detail: progressDetail,
      validation_report: null,
      warnings: [],
      error,
      cancellation_requested: false,
      created_at: "2026-08-11T01:00:00Z",
      updated_at: "2026-08-11T01:00:00Z",
    },
  };
}

describe("OCTX export task center", () => {
  it("shows workflow progress, cancellation, and repeat download actions", () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="en-US" timeZone="UTC" messages={messages}>
        <OctxExportTaskList
          tasks={[
            task("queued", "queued", 0),
            task("packaging", "packaging", 0.6),
            task("ready", "ready", 1),
          ]}
          onCancel={vi.fn()}
          onDownload={vi.fn()}
          onDiagnostics={vi.fn()}
          onDismiss={vi.fn()}
        />
      </NextIntlClientProvider>,
    );

    expect(html).toContain("Background export tasks");
    expect(html).toContain("Queued");
    expect(html).toContain("Validating and packaging");
    expect(html).toContain("60%");
    expect(html).toContain("Cancel");
    expect(html).toContain("Download again");
  });

  it("shows the real export record progress instead of a static snapshot label", () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="en-US" timeZone="UTC" messages={messages}>
        <OctxExportTaskList
          tasks={[
            task("vectors", "exporting", 0.52, null, {
              phase: "vectors",
              kind: "entity.name",
              completed: 8000,
              total: 11985,
            }),
          ]}
          onCancel={vi.fn()}
          onDownload={vi.fn()}
          onDiagnostics={vi.fn()}
          onDismiss={vi.fn()}
        />
      </NextIntlClientProvider>,
    );

    expect(html).toContain("Exporting entity vectors");
    expect(html).toContain("8,000 / 11,985");
  });

  it("identifies documents that need re-extraction and links to their source", () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="en-US" timeZone="UTC" messages={messages}>
        <OctxExportTaskList
          tasks={[
            task("failed", "failed", 0.1, {
              code: "octx_source_reextract_required",
              message: "legacy graph",
              retryable: false,
              details: {
                recovery_action: "reprocess_documents",
                event_count: 2,
                documents: [
                  { id: "doc-1", filename: "legacy.md", event_count: 2 },
                ],
              },
            }),
          ]}
          onCancel={vi.fn()}
          onDownload={vi.fn()}
          onDiagnostics={vi.fn()}
          onDismiss={vi.fn()}
        />
      </NextIntlClientProvider>,
    );

    expect(html).toContain("Re-extract the following documents before exporting");
    expect(html).toContain("legacy.md");
    expect(html).toContain("2 events");
    expect(html).toContain('href="/knowledge/source-1"');
    expect(html).toContain("Go to document list");
    expect(html).toContain("Export diagnostic log");
  });

  it("offers dismissal for terminal tasks without replacing active cancellation", () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="en-US" timeZone="UTC" messages={messages}>
        <OctxExportTaskList
          tasks={[
            task("active", "packaging", 0.6),
            task("ready", "ready", 1),
            task("failed", "failed", 0.4),
            task("cancelled", "cancelled", 1),
          ]}
          onCancel={vi.fn()}
          onDownload={vi.fn()}
          onDiagnostics={vi.fn()}
          onDismiss={vi.fn()}
        />
      </NextIntlClientProvider>,
    );

    expect(html.match(/aria-label="Close"/g)).toHaveLength(3);
    expect(html).toContain("Cancel");
    expect(html).toContain("Download again");
  });
});
