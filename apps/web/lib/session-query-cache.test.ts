import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  clearSessionQueryCache,
  invalidateSessionQuery,
  querySession,
} from "./session-query-cache";

describe("session query cache", () => {
  beforeEach(() => {
    clearSessionQueryCache();
  });

  it("dedupes in-flight fetches and serves warm values", async () => {
    const fetcher = vi.fn(async () => "ok");
    const [a, b] = await Promise.all([
      querySession("a", fetcher, 30_000),
      querySession("a", fetcher, 30_000),
    ]);
    expect(a).toBe("ok");
    expect(b).toBe("ok");
    expect(fetcher).toHaveBeenCalledTimes(1);

    await querySession("a", fetcher, 30_000);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("invalidates a warm entry", async () => {
    const fetcher = vi.fn(async () => "next");
    await querySession("b", async () => "first", 30_000);
    invalidateSessionQuery("b");
    await querySession("b", fetcher, 30_000);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
