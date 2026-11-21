import { api } from "@/lib/api";
import type { Doc, Source } from "@/lib/types";

const STALE_MS = 60_000;

export type SourceDetailPayload = {
  source: Source;
  documents: Doc[];
};

type CacheEntry = {
  value: SourceDetailPayload;
  cachedAt: number;
};

const cache = new Map<string, CacheEntry>();
const pending = new Map<string, Promise<SourceDetailPayload>>();

/** Synchronous peek at a warm source-detail payload. */
export function peekSourceDetailCache(sourceId: string): SourceDetailPayload | null {
  return cache.get(sourceId)?.value ?? null;
}

export function invalidateSourceDetailCache(sourceId?: string) {
  if (sourceId) {
    cache.delete(sourceId);
    pending.delete(sourceId);
    return;
  }
  cache.clear();
  pending.clear();
}

export function seedSourceDetailCache(sourceId: string, payload: SourceDetailPayload) {
  cache.set(sourceId, { value: payload, cachedAt: Date.now() });
}

/**
 * Session-scoped source detail loader with in-flight dedupe and a short TTL.
 * Soft navigations between /knowledge and /knowledge/[id] reuse the last payload.
 */
export async function loadSourceDetailSession(
  sourceId: string,
  options: { force?: boolean } = {},
): Promise<SourceDetailPayload> {
  const force = Boolean(options.force);
  const hit = cache.get(sourceId);
  const fresh = hit !== undefined && Date.now() - hit.cachedAt < STALE_MS;
  if (!force && fresh) return hit.value;

  // Always coalesce in-flight requests, even for forced revalidation.
  const inFlight = pending.get(sourceId);
  if (inFlight) return inFlight;

  const request = Promise.all([api.getSource(sourceId), api.listDocuments(sourceId)])
    .then(([source, documents]) => {
      const payload = { source, documents };
      cache.set(sourceId, { value: payload, cachedAt: Date.now() });
      return payload;
    })
    .finally(() => {
      if (pending.get(sourceId) === request) pending.delete(sourceId);
    });

  pending.set(sourceId, request);
  return request;
}
