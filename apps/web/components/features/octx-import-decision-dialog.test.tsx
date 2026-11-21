import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";

import messages from "@/messages/en-US.json";
import { AlertDialog } from "@/components/ui/alert-dialog";
import {
  buildImportDecisionRequest,
  OctxImportDecisionPanel,
} from "./octx-import-decision-dialog";

describe("OCTX import decision dialog", () => {
  it("defaults to the safer create-new choice with SAG-native hierarchy", () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="en-US" timeZone="UTC" messages={messages}>
        <AlertDialog open><OctxImportDecisionPanel
          sourceName="AI"
          hasLocalChanges={false}
          allowUpdate
          selectedAction="new"
          discard={false}
          submitting={false}
          onSelect={vi.fn()}
          onDiscardChange={vi.fn()}
          onCancel={vi.fn()}
          onContinue={vi.fn()}
        /></AlertDialog>
      </NextIntlClientProvider>,
    );

    expect(html).toContain("Duplicate OCTX source detected");
    expect(html).toContain("Existing source");
    expect(html).toContain("Recommended");
    expect(html).toContain('role="radio"');
    expect(html).toContain('aria-checked="true"');
    expect(html).toContain("Continue");
  });

  it("keeps local-change confirmation inside the update choice", () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="en-US" timeZone="UTC" messages={messages}>
        <AlertDialog open><OctxImportDecisionPanel
          sourceName="AI"
          hasLocalChanges
          allowUpdate
          selectedAction="update"
          discard={false}
          submitting={false}
          onSelect={vi.fn()}
          onDiscardChange={vi.fn()}
          onCancel={vi.fn()}
          onContinue={vi.fn()}
        /></AlertDialog>
      </NextIntlClientProvider>,
    );

    expect(html).toContain("Discard local changes in the existing source");
    expect(html).toContain("disabled");
  });

  it("does not offer update when the backend disallows it", () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="en-US" timeZone="UTC" messages={messages}>
        <AlertDialog open><OctxImportDecisionPanel
          sourceName="AI"
          hasLocalChanges={false}
          allowUpdate={false}
          selectedAction="new"
          discard={false}
          submitting={false}
          onSelect={vi.fn()}
          onDiscardChange={vi.fn()}
          onCancel={vi.fn()}
          onContinue={vi.fn()}
        /></AlertDialog>
      </NextIntlClientProvider>,
    );

    expect(html).not.toContain("Update existing source");
  });

  it("builds unchanged backend decision payloads", () => {
    expect(buildImportDecisionRequest("new", "signed", "source-1", false)).toEqual({
      action: "new",
      decision_token: "signed",
    });
    expect(buildImportDecisionRequest("update", "signed", "source-1", true)).toEqual({
      action: "update",
      decision_token: "signed",
      target_source_id: "source-1",
      discard_local_changes: true,
    });
  });
});
