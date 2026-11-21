import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";

import messages from "@/messages/en-US.json";
import { TooltipProvider } from "@/components/ui/tooltip";
import { OctxExportProvider } from "@/components/features/octx-export-provider";
import { dismissFolderImportDialog } from "@/components/features/folder-import-dialog";
import SourceDetailPage from "./page";

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "3fe9533639544615bc732d8d7a8f648e" }),
  useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DialogContent: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => <section className={className}>{children}</section>,
  DialogDescription: ({ children }: { children: React.ReactNode }) => <p>{children}</p>,
  DialogHeader: ({ children }: { children: React.ReactNode }) => <header>{children}</header>,
  DialogTitle: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2>,
}));

vi.mock("@/components/features/use-source-content", () => ({
  useSourceContent: () => ({
    source: {
      id: "3fe9533639544615bc732d8d7a8f648e",
      name: "AI",
      description: "Test source",
      source_type: "document",
      connector_kind: "file_upload",
      status: "active",
      document_count: 0,
      chunk_count: 0,
      event_count: 0,
      created_at: "2026-07-27T12:00:00Z",
      updated_at: "2026-07-27T12:00:00Z",
    },
    documents: [],
    refresh: vi.fn(),
    notFound: false,
  }),
}));

describe("source detail page", () => {
  it("cancels an active folder import before dismissing the parent dialog", () => {
    const actions: string[] = [];

    dismissFolderImportDialog(
      { dismiss: () => actions.push("cancel") },
      (open) => actions.push(`open:${open}`),
    );

    expect(actions).toEqual(["cancel", "open:false"]);
  });

  it("shows the loaded source id with a copy action", () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider
        locale="en-US"
        timeZone="UTC"
        messages={messages}
      >
        <TooltipProvider>
          <OctxExportProvider>
            <SourceDetailPage />
          </OctxExportProvider>
        </TooltipProvider>
      </NextIntlClientProvider>,
    );

    expect(html).toContain("Source ID");
    expect(html).toContain(
      'title="3fe9533639544615bc732d8d7a8f648e"',
    );
    expect(html).toContain('aria-label="Copy source ID"');
  });

  it("keeps single-file upload and adds the guided folder workflow", () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider
        locale="en-US"
        timeZone="UTC"
        messages={messages}
      >
        <TooltipProvider>
          <OctxExportProvider>
            <SourceDetailPage />
          </OctxExportProvider>
        </TooltipProvider>
      </NextIntlClientProvider>,
    );

    expect(html).toContain("Drop files here or click to choose");
    expect(html).toContain("Choose folder");
    expect(html).toContain("Scan result");
    expect(html).toContain("Inspect conflicts");
    expect(html).toContain("Final confirmation");
  });

  it("constrains the document upload dialog to the viewport", () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider
        locale="en-US"
        timeZone="UTC"
        messages={messages}
      >
        <TooltipProvider>
          <OctxExportProvider>
            <SourceDetailPage />
          </OctxExportProvider>
        </TooltipProvider>
      </NextIntlClientProvider>,
    );

    expect(html).toContain("max-h-[calc(100dvh-2rem)]");
    expect(html).toContain("overflow-hidden");
  });
});
