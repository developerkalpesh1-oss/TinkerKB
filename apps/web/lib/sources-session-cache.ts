import { api } from "@/lib/api";
import type { Source } from "@/lib/types";

const STALE_MS = 60_000;

let cached: Source[] | null = null;
let cachedAt = 0;
let pending: Promise<Source[]> | null = null;

/** Synchronous peek at the in-memory session sources cache. */
export function peekSourcesCache(): Source[] | null {
  return cached;
}

export function invalidateSourcesCache() {
  cached = null;
  cachedAt = 0;
}

export function seedSourcesCache(sources: Source[]) {
  cached = sources;
  cachedAt = Date.now();
}

export function upsertSourcesCache(source: Source) {
  const rest = (cached ?? []).filter((item) => item.id !== source.id);
  cached = [source, ...rest];
  cachedAt = Date.now();
}

/**
 * Session-scoped sources loader with in-flight dedupe and a short TTL.
 * Shared by Knowledge, Search, Chat, and Settings so soft navigation
 * does not re-hit GET /sources.
 */
export async function loadSourcesSession(
  options: { force?: boolean } = {},
): Promise<Source[]> {
  const force = Boolean(options.force);
  const fresh = cached !== null && Date.now() - cachedAt < STALE_MS;
  if (!force && fresh) return cached as Source[];
  if (!force && pending) return pending;

  const request = api
    .listSources()
    .then((sources) => {
      cached = sources;
      cachedAt = Date.now();
      return sources;
    })
    .finally(() => {
      if (pending === request) pending = null;
    });

  pending = request;
  return request;
}
