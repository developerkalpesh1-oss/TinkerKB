import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api", () => ({
  api: {
    listSources: vi.fn(),
  },
}));

import { api } from "@/lib/api";
import {
  invalidateSourcesCache,
  loadSourcesSession,
  peekSourcesCache,
  seedSourcesCache,
  upsertSourcesCache,
} from "./sources-session-cache";
import type { Source } from "./types";

const sample: Source = {
  id: "src-1",
  name: "Docs",
  description: "",
  source_type: "document",
  connector_kind: "file_upload",
  status: "active",
  document_count: 1,
  chunk_count: 1,
  event_count: 0,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

describe("sources session cache", () => {
  beforeEach(() => {
    invalidateSourcesCache();
    vi.mocked(api.listSources).mockReset();
  });

  it("dedupes concurrent loads and serves the warm cache", async () => {
    vi.mocked(api.listSources).mockResolvedValue([sample]);

    const [a, b] = await Promise.all([loadSourcesSession(), loadSourcesSession()]);
    expect(a).toEqual([sample]);
    expect(b).toEqual([sample]);
    expect(api.listSources).toHaveBeenCalledTimes(1);
    expect(peekSourcesCache()).toEqual([sample]);

    await loadSourcesSession();
    expect(api.listSources).toHaveBeenCalledTimes(1);
  });

  it("force reload bypasses the warm cache", async () => {
    seedSourcesCache([sample]);
    vi.mocked(api.listSources).mockResolvedValue([{ ...sample, name: "Updated" }]);

    const next = await loadSourcesSession({ force: true });
    expect(next[0]?.name).toBe("Updated");
    expect(api.listSources).toHaveBeenCalledTimes(1);
  });

  it("upserts a source without clearing the session cache", () => {
    seedSourcesCache([sample]);
    upsertSourcesCache({ ...sample, name: "Renamed" });
    expect(peekSourcesCache()?.[0]?.name).toBe("Renamed");
  });
});
