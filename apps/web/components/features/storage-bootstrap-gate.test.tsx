/** @vitest-environment jsdom */

import * as React from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import messages from "@/messages/en-US.json";
import { api, ApiError } from "@/lib/api";
import { clearToken, getToken, setToken } from "@/lib/auth";
import {
  createStorageBootstrapPoller,
  viewForStorageBootstrap,
} from "@/lib/storage-bootstrap";
import type { StorageBootstrapStatus } from "@/lib/types";
import {
  StorageBootstrapGate,
  StorageBootstrapGateView,
} from "./storage-bootstrap-gate";

function status(
  phase: StorageBootstrapStatus["phase"],
  overrides: Partial<StorageBootstrapStatus> = {},
): StorageBootstrapStatus {
  return {
    phase,
    detected_version: "0.7",
    target_version: "0.8.2",
    choices: phase === "choice_required" ? ["fresh"] : [],
    stage: null,
    error: null,
    recoverable: false,
    runtime_ready: phase === "ready",
    ...overrides,
  };
}

function provider(children: React.ReactNode) {
  return (
    <NextIntlClientProvider
      locale="en-US"
      timeZone="UTC"
      messages={messages}
    >
      {children}
    </NextIntlClientProvider>
  );
}

function renderView(
  bootstrapStatus: StorageBootstrapStatus,
  options: {
    authenticated?: boolean;
    selectedChoice?: "fresh" | null;
  } = {},
) {
  return renderToStaticMarkup(
    provider(
      <StorageBootstrapGateView
        status={bootstrapStatus}
        authenticated={options.authenticated ?? false}
        selectedChoice={options.selectedChoice ?? null}
        submitting={false}
        loginName=""
        loginEmail=""
        loginPassword=""
        authStatus={{ mode: "local", registration_required: false, registration_open: false }}
        loginLoading={false}
        errorMessage={null}
        onSelectChoice={vi.fn()}
        onCancelChoice={vi.fn()}
        onConfirmChoice={vi.fn()}
        onLoginNameChange={vi.fn()}
        onLoginEmailChange={vi.fn()}
        onLoginPasswordChange={vi.fn()}
        onLogin={vi.fn()}
        onRetry={vi.fn()}
      >
        <div>App mounted</div>
      </StorageBootstrapGateView>,
    ),
  );
}

async function mountGate(options: { strict?: boolean } = {}) {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  const gate = provider(
    <StorageBootstrapGate>
      <div>App mounted</div>
    </StorageBootstrapGate>,
  );
  await act(async () => {
    root.render(options.strict ? <React.StrictMode>{gate}</React.StrictMode> : gate);
  });
  return { container, root };
}

async function unmount(root: Root, container: HTMLElement) {
  await act(async () => root.unmount());
  container.remove();
}

function button(container: HTMLElement, text: string): HTMLButtonElement {
  const match = [...container.querySelectorAll("button")].find((candidate) =>
    candidate.textContent?.includes(text),
  );
  if (!match) throw new Error(`button not found: ${text}`);
  return match;
}

async function click(element: HTMLElement) {
  await act(async () => element.click());
}

async function enterLoginName(container: HTMLElement, name: string) {
  const input = container.querySelector("input");
  if (!(input instanceof HTMLInputElement)) throw new Error("login input not found");
  await act(async () => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(input, name);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

beforeEach(() => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean })
    .IS_REACT_ACT_ENVIRONMENT = true;
  clearToken();
  vi.restoreAllMocks();
  vi.spyOn(api, "authStatus").mockResolvedValue({
    mode: "local",
    registration_required: false,
    registration_open: false,
  });
});

afterEach(() => {
  document.body.replaceChildren();
  clearToken();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("storage bootstrap state", () => {
  it("maps every backend phase to the gate view", () => {
    expect(viewForStorageBootstrap(status("ready")).kind).toBe("ready");
    expect(viewForStorageBootstrap(status("choice_required")).kind).toBe("choice");
    expect(viewForStorageBootstrap(status("processing")).kind).toBe("processing");
    expect(viewForStorageBootstrap(status("failed")).kind).toBe("failed");
  });

  it("polls once per second during processing and stops at a terminal phase", async () => {
    vi.useFakeTimers();
    const load = vi
      .fn<() => Promise<StorageBootstrapStatus>>()
      .mockResolvedValueOnce(status("processing", { stage: "copying" }))
      .mockResolvedValueOnce(status("ready"));
    const onStatus = vi.fn();

    const stop = createStorageBootstrapPoller(load, onStatus);
    await vi.advanceTimersByTimeAsync(999);
    expect(load).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(load).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(load).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(3_000);
    expect(load).toHaveBeenCalledTimes(2);
    expect(onStatus).toHaveBeenLastCalledWith(expect.objectContaining({ phase: "ready" }));

    stop();
  });
});

describe("StorageBootstrapGateView", () => {
  it("renders application children only when storage is ready", () => {
    expect(renderView(status("ready"))).toContain("App mounted");
    expect(renderView(status("processing"))).not.toContain("App mounted");
  });

  it("shows existing-account login without registration when a choice is required", () => {
    const html = renderView(status("choice_required"));
    expect(html).toContain("Incompatible legacy knowledge data was detected");
    expect(html).toContain("upload your documents again");
    expect(html).not.toContain("Migrate legacy knowledge base");
    expect(html).not.toContain("0.7");
    expect(html).not.toContain("0.8.2");
    expect(html).toContain("Sign in with an existing account");
    expect(html).not.toContain("Register");
    expect(html).not.toContain("/Users/owner/legacy-engine");
  });

  it("shows only choices allowed by the backend for historical rebuilds", () => {
    const html = renderView(status("choice_required", { choices: ["fresh"] }), { authenticated: true });
    expect(html).toContain("Create a fresh knowledge base");
    expect(html).not.toContain("Migrate legacy knowledge base");
  });

  it("requires a second confirmation and explains the fresh-workspace effects", () => {
    const html = renderView(
      status("choice_required", { preserved_path: "/Users/owner/legacy-engine" }),
      { authenticated: true, selectedChoice: "fresh" },
    );
    expect(html).toContain("Confirm again");
    expect(html).toContain("keep your account and model settings");
    expect(html).toContain("backup");
    expect(html).toContain("conversations");
    expect(html).toContain("agents");
    expect(html).toContain("will no longer appear in TinkerKB");
    expect(html).toContain("Upload your documents again");
    expect(html).toContain("automatic merging is not supported");
    expect(html).toContain("/Users/owner/legacy-engine");
  });

  it("offers only a confirmed rebuild, processing stage, and recoverable failure action", () => {
    const choice = renderView(status("choice_required"), { authenticated: true });
    const processing = renderView(status("processing", { stage: "copying" }));
    const failed = renderView(
      status("failed", { error: "Insufficient disk space", recoverable: true }),
      { authenticated: true },
    );
    expect(choice).not.toContain("Migrate legacy knowledge base");
    expect(choice).toContain("Create a fresh knowledge base");
    expect(processing).toContain("Copying the legacy knowledge base");
    expect(failed).toContain("Insufficient disk space");
    expect(failed).toContain("Retry");
  });
});

describe("StorageBootstrapGate interactions", () => {
  it("mounts a ready workspace without requiring the maintenance login endpoint", async () => {
    vi.spyOn(api, "storageBootstrap").mockResolvedValue(status("ready"));
    vi.mocked(api.authStatus).mockRejectedValue(new Error("unavailable"));
    const mounted = await mountGate();
    expect(mounted.container.textContent).toContain("App mounted");
    expect(api.authStatus).not.toHaveBeenCalled();
    await unmount(mounted.root, mounted.container);
  });

  it("cancelling the rebuild confirmation does not submit or clear data", async () => {
    setToken("owner-token");
    vi.spyOn(api, "storageBootstrap").mockResolvedValue(status("choice_required"));
    const choose = vi.spyOn(api, "chooseStorageBootstrap");
    const mounted = await mountGate();
    await click(button(mounted.container, "Create a fresh knowledge base"));
    await click(button(mounted.container, "Back to choices"));
    expect(choose).not.toHaveBeenCalled();
    expect(mounted.container.textContent).toContain("Create a fresh knowledge base");
    await unmount(mounted.root, mounted.container);
  });

  it("uses email and password in the maintenance gate when password authentication is enabled", async () => {
    vi.mocked(api.authStatus).mockResolvedValue({
      mode: "password",
      registration_required: false,
      registration_open: false,
    });
    vi.spyOn(api, "storageBootstrap").mockResolvedValue(status("choice_required"));

    const mounted = await mountGate();

    expect(mounted.container.querySelector('input[type="email"]')).not.toBeNull();
    expect(mounted.container.querySelector('input[type="password"]')).not.toBeNull();
    expect(mounted.container.querySelector('input[autocomplete="name"]')).toBeNull();
    await unmount(mounted.root, mounted.container);
  });

  it("hydrates an existing token and deduplicates Strict Mode startup", async () => {
    setToken("existing-token");
    const load = vi.spyOn(api, "storageBootstrap").mockResolvedValue(status("choice_required"));
    const mounted = await mountGate({ strict: true });

    expect(getToken()).toBe("existing-token");
    expect(load).toHaveBeenCalledTimes(1);
    expect(mounted.container.textContent).toContain("Create a fresh knowledge base");
    expect(mounted.container.textContent).not.toContain("Migrate legacy knowledge base");
    expect(mounted.container.textContent).not.toContain("Sign in with an existing account");
    await unmount(mounted.root, mounted.container);
  });

  it("recovers an initial status 401 inside the existing-account gate", async () => {
    setToken("expired-token");
    const load = vi
      .spyOn(api, "storageBootstrap")
      .mockRejectedValueOnce(new ApiError(401, "auth_error", "Your session has expired. Sign in again."))
      .mockResolvedValueOnce(status("choice_required"));

    const mounted = await mountGate();

    expect(load).toHaveBeenCalledTimes(2);
    expect(getToken()).toBeNull();
    expect(mounted.container.textContent).toContain("Sign in with an existing account");
    expect(window.location.pathname).not.toBe("/login");
    await unmount(mounted.root, mounted.container);
  });

  it("keeps wrong-name login inside the gate and accepts an exact existing name", async () => {
    vi.spyOn(api, "storageBootstrap").mockResolvedValue(status("choice_required"));
    const login = vi
      .spyOn(api, "login")
      .mockRejectedValueOnce(new ApiError(401, "auth_error", "Account not found"))
      .mockResolvedValueOnce({
        access_token: "owner-token",
        token_type: "bearer",
        user: { id: "owner", email: "owner@example.test", name: "Owner", created_at: "2026-08-16" },
      });
    const mounted = await mountGate();

    await enterLoginName(mounted.container, "Missing");
    await click(button(mounted.container, "Sign in and continue"));
    expect(login).toHaveBeenLastCalledWith({ name: "Missing" });
    expect(mounted.container.textContent).toContain("Account not found");
    expect(mounted.container.textContent).toContain("Sign in with an existing account");

    await enterLoginName(mounted.container, "Owner");
    await click(button(mounted.container, "Sign in and continue"));
    expect(login).toHaveBeenLastCalledWith({ name: "Owner" });
    expect(getToken()).toBe("owner-token");
    expect(mounted.container.textContent).toContain("Create a fresh knowledge base");
    expect(mounted.container.textContent).not.toContain("Migrate legacy knowledge base");
    await unmount(mounted.root, mounted.container);
  });

  it.each(["fresh"] as const)(
    "requires confirmation and locks duplicate %s submissions",
    async (choice) => {
      setToken("owner-token");
      vi.spyOn(api, "storageBootstrap").mockResolvedValue(status("choice_required"));
      let resolveChoice!: (value: StorageBootstrapStatus) => void;
      const choose = vi.spyOn(api, "chooseStorageBootstrap").mockImplementation(
        () => new Promise((resolve) => { resolveChoice = resolve; }),
      );
      const mounted = await mountGate();

      await click(button(mounted.container, "Create a fresh knowledge base"));
      expect(choose).not.toHaveBeenCalled();
      const confirm = button(mounted.container, "Confirm and start");
      await act(async () => {
        confirm.click();
        confirm.click();
      });
      expect(choose).toHaveBeenCalledTimes(1);
      expect(choose).toHaveBeenCalledWith(choice);
      await act(async () => resolveChoice(status("processing", { stage: "queued" })));
      expect(mounted.container.textContent).toContain("Preparing the new knowledge storage");
      await unmount(mounted.root, mounted.container);
    },
  );

  it("keeps the accepted choice locked when the submit response times out", async () => {
    setToken("owner-token");
    vi.spyOn(api, "storageBootstrap")
      .mockResolvedValueOnce(status("choice_required"))
      .mockRejectedValueOnce(new ApiError(0, "timeout", "The request timed out. Check your connection and try again."));
    vi.spyOn(api, "chooseStorageBootstrap").mockRejectedValue(
      new ApiError(0, "timeout", "The request timed out. Check your connection and try again."),
    );
    const mounted = await mountGate();

    await click(button(mounted.container, "Create a fresh knowledge base"));
    await click(button(mounted.container, "Confirm and start"));

    expect(mounted.container.textContent).toContain("Preparing the new knowledge storage");
    expect(mounted.container.textContent).not.toContain("timed out");
    expect([...mounted.container.querySelectorAll("button")]).toHaveLength(0);
    await unmount(mounted.root, mounted.container);
  });

  it("uses authoritative processing state after a gateway timeout", async () => {
    setToken("owner-token");
    const load = vi
      .spyOn(api, "storageBootstrap")
      .mockResolvedValueOnce(status("choice_required"))
      .mockResolvedValueOnce(status("processing", {
        stage: "backup",
        accepted_choice: "fresh",
      }));
    vi.spyOn(api, "chooseStorageBootstrap").mockRejectedValue(
      new ApiError(504, "gateway_timeout", "Gateway Timeout"),
    );
    const mounted = await mountGate();

    await click(button(mounted.container, "Create a fresh knowledge base"));
    await click(button(mounted.container, "Confirm and start"));

    expect(load).toHaveBeenCalledTimes(2);
    expect(mounted.container.textContent).toContain("Backing up application data");
    expect(mounted.container.textContent).not.toContain("Gateway Timeout");
    expect([...mounted.container.querySelectorAll("button")]).toHaveLength(0);
    await unmount(mounted.root, mounted.container);
  });

  it("owns choice 401, clears the token, and returns to existing-account login", async () => {
    setToken("expired-token");
    vi.spyOn(api, "storageBootstrap").mockResolvedValue(status("choice_required"));
    vi.spyOn(api, "chooseStorageBootstrap").mockRejectedValue(
      new ApiError(401, "auth_error", "Your session has expired. Sign in again."),
    );
    const mounted = await mountGate();

    await click(button(mounted.container, "Create a fresh knowledge base"));
    await click(button(mounted.container, "Confirm and start"));
    expect(getToken()).toBeNull();
    expect(mounted.container.textContent).toContain("Sign in with an existing account");
    await unmount(mounted.root, mounted.container);
  });

  it("reposts the authenticated accepted choice when retrying a recoverable failure", async () => {
    setToken("owner-token");
    vi.spyOn(api, "storageBootstrap").mockResolvedValue(
      status("failed", { recoverable: true, accepted_choice: "fresh" }),
    );
    const choose = vi.spyOn(api, "chooseStorageBootstrap").mockResolvedValue(
      status("processing", { stage: "queued", accepted_choice: "fresh" }),
    );
    const mounted = await mountGate();

    await click(button(mounted.container, "Retry"));
    expect(choose).toHaveBeenCalledTimes(1);
    expect(choose).toHaveBeenCalledWith("fresh");
    expect(mounted.container.textContent).toContain("Preparing the new knowledge storage");
    await unmount(mounted.root, mounted.container);
  });

  it("handles a retry 401 without leaving the maintenance gate", async () => {
    setToken("expired-token");
    vi.spyOn(api, "storageBootstrap").mockResolvedValue(
      status("failed", { recoverable: true, accepted_choice: "fresh" }),
    );
    const choose = vi.spyOn(api, "chooseStorageBootstrap").mockRejectedValue(
      new ApiError(401, "auth_error", "Your session has expired. Sign in again."),
    );
    const mounted = await mountGate();

    await click(button(mounted.container, "Retry"));
    expect(choose).toHaveBeenCalledWith("fresh");
    expect(getToken()).toBeNull();
    expect(mounted.container.textContent).toContain("Sign in with an existing account");
    await unmount(mounted.root, mounted.container);
  });

  it("recovers a polling 401 without navigation and shows existing-account login", async () => {
    vi.useFakeTimers();
    setToken("owner-token");
    const load = vi
      .spyOn(api, "storageBootstrap")
      .mockResolvedValueOnce(status("processing", { stage: "queued" }))
      .mockRejectedValueOnce(new ApiError(401, "auth_error", "Your session has expired. Sign in again."))
      .mockResolvedValueOnce(
        status("failed", { error: "Upgrade paused", recoverable: true }),
      );
    const mounted = await mountGate();

    await act(async () => vi.advanceTimersByTimeAsync(1_000));

    expect(load).toHaveBeenCalledTimes(3);
    expect(getToken()).toBeNull();
    expect(mounted.container.textContent).toContain("Sign in with an existing account");
    expect(window.location.pathname).not.toBe("/login");
    await unmount(mounted.root, mounted.container);
  });

  it("polls after one second, clears a recovered poll error, and stops on terminal status", async () => {
    vi.useFakeTimers();
    const load = vi
      .spyOn(api, "storageBootstrap")
      .mockResolvedValueOnce(status("processing", { stage: "queued" }))
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(status("processing", { stage: "copying" }))
      .mockResolvedValueOnce(status("ready"));
    const mounted = await mountGate();

    await act(async () => vi.advanceTimersByTimeAsync(1_000));
    expect(mounted.container.textContent).toContain("Upgrade progress is temporarily unavailable. Retrying will continue.");
    await act(async () => vi.advanceTimersByTimeAsync(1_000));
    expect(mounted.container.textContent).toContain("Copying the legacy knowledge base");
    expect(mounted.container.textContent).not.toContain("Upgrade progress is temporarily unavailable. Retrying will continue.");
    await act(async () => vi.advanceTimersByTimeAsync(1_000));
    expect(mounted.container.textContent).toContain("App mounted");
    await act(async () => vi.advanceTimersByTimeAsync(3_000));
    expect(load).toHaveBeenCalledTimes(4);
    await unmount(mounted.root, mounted.container);
  });

  it("cleans up polling on unmount", async () => {
    vi.useFakeTimers();
    const load = vi.spyOn(api, "storageBootstrap").mockResolvedValue(
      status("processing", { stage: "queued" }),
    );
    const mounted = await mountGate();
    await unmount(mounted.root, mounted.container);
    await vi.advanceTimersByTimeAsync(3_000);
    expect(load).toHaveBeenCalledTimes(1);
  });
});


describe("existing workspace configuration independence", () => {
  it.each([
    new ApiError(500, "settings_unavailable", "settings temporarily unavailable"),
    new ApiError(0, "network", "settings request offline"),
  ])("enters a ready authenticated workspace without reading model settings: %s", async error => {
    setToken("existing-owner-token");
    vi.spyOn(api, "storageBootstrap").mockResolvedValue(status("ready"));
    const config = vi.spyOn(api, "getModelConfig").mockRejectedValue(error);
    const mounted = await mountGate();
    try {
      expect(mounted.container.textContent).toContain("App mounted");
      expect(config).not.toHaveBeenCalled();
    } finally {
      await unmount(mounted.root, mounted.container);
    }
  });
});
