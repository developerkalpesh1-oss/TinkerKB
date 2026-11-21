/** @vitest-environment jsdom */

import * as React from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "@/lib/api";
import { beginDocumentMutation, deriveDocumentActivity } from "@/lib/document-activity";
import type { Doc, Source } from "@/lib/types";
import messages from "@/messages/en-US.json";
import en from "@/messages/en-US.json";
import { DocumentList } from "./document-list";
import { DocumentDetailContent } from "./detail-panel";
import { OctxExportProvider } from "./octx-export-provider";
import { useSourceContent } from "./use-source-content";

const base: Doc = {
  id: "doc-1", source_id: "source-1", filename: "report.pdf",
  content_type: "application/pdf", size_bytes: 123, status: "extracting", has_publication: false,
  chunk_count: 20, event_count: 0, progress: 52, token_usage: 0, error: null,
  original_file_available: false,
  processing_stage: "extracting", processed_chunks: 8, total_chunks: 20,
  created_at: "2026-10-07T00:00:00Z", updated_at: "2026-10-07T00:00:00Z",
};

function provider(children: React.ReactNode) {
  return <NextIntlClientProvider locale="en-US" timeZone="UTC" messages={en}>
    {children}
  </NextIntlClientProvider>;
}

function list(doc: Doc, variant: "normal" | "compact" = "normal", resume = false) {
  const container = document.createElement("div");
  const activity = deriveDocumentActivity(doc, resume ? beginDocumentMutation(doc, "resume") : undefined);
  container.innerHTML = renderToStaticMarkup(provider(
    <OctxExportProvider>
      <DocumentList sourceId="source-1" sourceName="Reports" documents={[doc]}
        activities={{ [doc.id]: activity }} onAction={async () => true} variant={variant} />
    </OctxExportProvider>,
  ));
  return container;
}

describe("document processing in existing list layouts", () => {
  it.each(["normal", "compact"] as const)("shows real chunk counts without an overall percentage in %s rows", (variant) => {
    const view = list(base, variant);
    expect(view.textContent).toContain("Processed 8 / 20 chunks");
    expect(view.textContent).not.toContain("%");
    const bar = view.querySelector('[role="progressbar"]');
    expect(bar?.getAttribute("aria-valuenow")).toBe("8");
    expect(bar?.getAttribute("aria-valuemax")).toBe("20");
  });

  it.each([
    ["queued", "pending", "Waiting to process"],
    ["parsing", "loading", "Parsing document"],
    ["chunking", "loading", "Splitting into chunks"],
    ["indexing", "loading", "Embedding chunks"],
    ["waiting_extraction", "extracting", "Waiting to extract"],
    ["finalizing", "extracting", "Organizing and saving results"],
    ["waiting_retry", "pending", "Waiting for background retry"],
  ] as const)("shows %s without borrowing counts from the previous stage", (stage, status, label) => {
    const view = list({ ...base, status, processing_stage: stage, processed_chunks: 20 });
    expect(view.textContent).toContain(label);
    expect(view.textContent).not.toContain("Processed 20 / 20 chunks");
    expect(view.querySelector('[role="progressbar"]')).toBeNull();
  });

  it("treats all chunks as awaiting persistence, never as a finished document", () => {
    const view = list({ ...base, processed_chunks: 20 });
    expect(view.textContent).toContain("Organizing and saving results");
    expect(view.textContent).not.toContain("Ready");
    expect(view.querySelector('[role="progressbar"]')).toBeNull();
  });

  it.each(["paused", "failed", "ready"] as const)("keeps %s authoritative over a stale processing stage", (status) => {
    const view = list({ ...base, status, processing_stage: "finalizing", processed_chunks: 20 });
    expect(view.textContent).toContain({ paused: "Paused", failed: "Failed", ready: "Ready" }[status]);
    expect(view.textContent).not.toContain("Organizing and saving results");
    expect(view.querySelector('[role="progressbar"]')).toBeNull();
  });

  it.each(["normal", "compact"] as const)("keeps old published exports available in %s rows", (variant) => {
    for (const status of ["paused", "failed", "extracting"] as const) {
      const view = list({ ...base, status, has_publication: true, event_count: 4 }, variant);
      const exportButton = view.querySelector<HTMLButtonElement>('button[title="Export this document as .octx"]');
      expect(exportButton).not.toBeNull();
      expect(exportButton?.disabled).toBe(false);
      if (variant === "normal") expect(view.textContent).toContain("20 chunks / 4 events");
    }
  });

  it("allows exporting the published version while a resume mutation is pending", () => {
    const view = list({ ...base, status: "paused", has_publication: true }, "normal", true);
    expect(view.querySelector<HTMLButtonElement>('button[title="Export this document as .octx"]')?.disabled).toBe(false);
  });

  it("does not offer export for an unpublished candidate", () => {
    expect(list({ ...base, has_publication: false }).querySelector('button[title="Export this document as .octx"]')).toBeNull();
  });

  it("keeps local resume feedback ahead of stale saved progress", () => {
    const view = list({ ...base, status: "paused", processed_chunks: 20 }, "normal", true);
    expect(view.textContent).toContain("Resuming");
    expect(view.textContent).not.toContain("Organizing and saving results");
    expect(view.querySelector('[role="progressbar"]')).toBeNull();
  });

  it.each(["paused", "failed"] as const)("retains the final reported count when saving ends as %s", (status) => {
    const view = list({ ...base, status, processing_stage: "finalizing", processed_chunks: 20 });
    expect(view.textContent).toContain("Processed 20 / 20 chunks");
    expect(view.textContent).toContain(status === "paused" ? "Paused" : "Failed");
    expect(view.querySelector('[role="progressbar"]')).toBeNull();
  });

  it.each([
    { processing_stage: undefined, processed_chunks: undefined, total_chunks: undefined },
    { processing_stage: "future_stage", processed_chunks: 8, total_chunks: 20 },
    { processed_chunks: null, total_chunks: 20 },
    { processed_chunks: 0, total_chunks: 0 },
    { processed_chunks: -1, total_chunks: 20 },
    { processed_chunks: 21, total_chunks: 20 },
  ])("does not invent chunk counts or use legacy percentages for incomplete data %j", (patch) => {
    const view = list({ ...base, ...patch });
    expect(view.textContent).toContain("Extracting");
    expect(view.textContent).not.toContain("%");
    expect(view.textContent).not.toMatch(/Processed \d+ \/ \d+ chunks/);
    expect(view.querySelector('[role="progressbar"]')).toBeNull();
  });

  it("renders equivalent English stage and count information", () => {
    expect(list(base, "normal").textContent).toContain("Processed 8 / 20 chunks");
    expect(list({ ...base, processing_stage: "finalizing" }, "compact").textContent)
      .toContain("Organizing and saving results");
  });
});

describe("live document details", () => {
  let root: Root;
  let container: HTMLDivElement;

  beforeEach(() => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    vi.useFakeTimers();
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ status: 404, ok: false }));
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  async function render(documentId = "doc-1") {
    await act(async () => root.render(provider(<DocumentDetailContent sourceId="source-1" documentId={documentId} />)));
  }

  it.each(["paused", "failed", "extracting"] as const)("shows the published body while the candidate is %s", async (status) => {
    vi.spyOn(api, "getDocument").mockResolvedValue({ ...base, status, has_publication: true });
    const fetchBody = vi.mocked(fetch).mockResolvedValue({
      status: 200, ok: true, text: async () => "the retained published text",
    } as Response);
    await render();
    expect(fetchBody).toHaveBeenCalledWith(expect.stringContaining("/parsed"), expect.any(Object));
    expect(container.textContent).toContain("the retained published text");
    expect(container.querySelector('[role="tab"][data-state="active"]')?.textContent).toBe("Parsed content");
  });

  it("refreshes a published body when publication changes without changing its boolean", async () => {
    vi.spyOn(api, "getDocument")
      .mockResolvedValueOnce({ ...base, has_publication: true })
      .mockResolvedValue({ ...base, has_publication: true, updated_at: "2026-10-07T00:01:00Z" });
    vi.mocked(fetch)
      .mockResolvedValueOnce({ status: 200, ok: true, text: async () => "first publication" } as Response)
      .mockResolvedValue({ status: 200, ok: true, text: async () => "replacement publication" } as Response);
    await render();
    expect(container.textContent).toContain("first publication");
    await act(async () => vi.advanceTimersByTimeAsync(4_000));
    expect(container.textContent).toContain("replacement publication");
    expect(container.textContent).not.toContain("first publication");
  });

  it("updates counts, then explains persistence and converges to ready", async () => {
    vi.spyOn(api, "getDocument")
      .mockResolvedValueOnce(base)
      .mockResolvedValueOnce({ ...base, processed_chunks: 15 })
      .mockResolvedValueOnce({ ...base, processed_chunks: 20, processing_stage: "finalizing" })
      .mockResolvedValue({ ...base, status: "ready", processed_chunks: 20, processing_stage: "ready", event_count: 4 });
    await render();
    expect(container.textContent).toContain("Processed 8 / 20 chunks");
    await act(async () => vi.advanceTimersByTimeAsync(4_000));
    expect(container.textContent).toContain("Processed 15 / 20 chunks");
    await act(async () => vi.advanceTimersByTimeAsync(4_000));
    expect(container.textContent).toContain("Checking and saving results. The document will be searchable when this finishes.");
    expect(container.querySelector('[role="progressbar"]')).toBeNull();
    await act(async () => vi.advanceTimersByTimeAsync(4_000));
    expect(container.textContent).toContain("Ready");
    expect(container.textContent).not.toContain("Checking and saving results");
    expect(container.textContent).not.toContain("%");
  });

  it("never applies a previous document's delayed response after switching selection", async () => {
    let release!: (doc: Doc) => void;
    vi.spyOn(api, "getDocument").mockImplementation((_source, id) => id === "doc-1"
      ? new Promise((resolve) => { release = resolve; })
      : Promise.resolve({ ...base, id, filename: "second.pdf", processed_chunks: 3 }));
    await render();
    await render("doc-2");
    expect(container.textContent).toContain("second.pdf");
    await act(async () => release(base));
    expect(container.textContent).toContain("second.pdf");
    expect(container.textContent).not.toContain("report.pdf");
    expect(container.textContent).toContain("Processed 3 / 20 chunks");
  });

  it("refreshes a paused document on focus and resumes live updates", async () => {
    vi.spyOn(api, "getDocument")
      .mockResolvedValueOnce({ ...base, status: "paused" })
      .mockResolvedValueOnce({ ...base, processed_chunks: 1 })
      .mockResolvedValue({ ...base, processed_chunks: 2 });
    await render();
    expect(container.textContent).toContain("Paused");
    await act(async () => window.dispatchEvent(new Event("focus")));
    expect(container.textContent).toContain("Processed 1 / 20 chunks");
    await act(async () => vi.advanceTimersByTimeAsync(4_000));
    expect(container.textContent).toContain("Processed 2 / 20 chunks");
  });

  it("wakes paused details after resume in the source controls without waiting for focus", async () => {
    let current: Doc = { ...base, status: "paused" };
    const source: Source = {
      id: "source-1", name: "Reports", description: "", source_type: "document",
      connector_kind: "file_upload", status: "active", document_count: 1,
      chunk_count: 20, event_count: 0, created_at: base.created_at, updated_at: base.updated_at,
    };
    vi.spyOn(api, "getSource").mockResolvedValue(source);
    vi.spyOn(api, "listDocuments").mockImplementation(async () => [current]);
    vi.spyOn(api, "getDocument").mockImplementation(async () => current);
    vi.spyOn(api, "resumeDocument").mockImplementation(async () => {
      current = { ...base, processing_stage: "waiting_extraction", processed_chunks: 0 };
      return {
        id: "job-1", type: "process_document", status: "running", source_id: "source-1",
        document_id: "doc-1", progress: 0, attempts: 1, error: null,
        created_at: base.created_at, started_at: base.created_at, finished_at: null,
      };
    });
    function SourceControls() {
      const { documents, mutateDocument } = useSourceContent("source-1");
      return <>
        <button onClick={() => documents?.[0] && void mutateDocument(documents[0], "resume")}>Resume</button>
        <DocumentDetailContent sourceId="source-1" documentId="doc-1" />
      </>;
    }
    await act(async () => root.render(provider(<SourceControls />)));
    expect(container.textContent).toContain("Paused");
    await act(async () => container.querySelector("button")!.click());
    expect(container.textContent).toContain("Waiting to extract");
    expect(container.textContent).not.toContain("Paused");
  });

  it("keeps the last snapshot on a transient poll failure and recovers on the next poll", async () => {
    vi.spyOn(api, "getDocument")
      .mockResolvedValueOnce(base)
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue({ ...base, processed_chunks: 16 });
    await render();
    await act(async () => vi.advanceTimersByTimeAsync(4_000));
    expect(container.textContent).toContain("Processed 8 / 20 chunks");
    await act(async () => vi.advanceTimersByTimeAsync(4_000));
    expect(container.textContent).toContain("Processed 16 / 20 chunks");
  });

  it("does not overlap polls while the document request is still pending", async () => {
    let release!: (doc: Doc) => void;
    const request = vi.spyOn(api, "getDocument").mockResolvedValueOnce(base)
      .mockImplementationOnce(() => new Promise((resolve) => { release = resolve; }))
      .mockResolvedValue({ ...base, processed_chunks: 18 });
    await render();
    await act(async () => vi.advanceTimersByTimeAsync(4_000));
    await act(async () => vi.advanceTimersByTimeAsync(12_000));
    expect(request).toHaveBeenCalledTimes(2);
    expect(container.textContent).toContain("Processed 8 / 20 chunks");
    await act(async () => release({ ...base, processed_chunks: 12 }));
    expect(container.textContent).toContain("Processed 12 / 20 chunks");
    await act(async () => vi.advanceTimersByTimeAsync(4_000));
    expect(container.textContent).toContain("Processed 18 / 20 chunks");
  });

  it("suspends requests in a hidden tab and refreshes when visible again", async () => {
    let hidden = false;
    vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
    const request = vi.spyOn(api, "getDocument").mockResolvedValueOnce(base)
      .mockResolvedValue({ ...base, processed_chunks: 17 });
    await render();
    hidden = true;
    await act(async () => vi.advanceTimersByTimeAsync(8_000));
    expect(request).toHaveBeenCalledTimes(1);
    hidden = false;
    await act(async () => document.dispatchEvent(new Event("visibilitychange")));
    expect(container.textContent).toContain("Processed 17 / 20 chunks");
  });
});
