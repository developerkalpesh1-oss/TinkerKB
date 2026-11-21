type CacheEntry<T> = {
  value?: T;
  expiresAt: number;
  promise?: Promise<T>;
};

const store = new Map<string, CacheEntry<unknown>>();

/**
 * Tiny session GET cache: dedupes in-flight requests and serves warm values
 * within `staleMs` without introducing a React Query dependency.
 */
export function querySession<T>(
  key: string,
  fetcher: () => Promise<T>,
  staleMs = 30_000,
): Promise<T> {
  const now = Date.now();
  const hit = store.get(key) as CacheEntry<T> | undefined;
  if (hit?.value !== undefined && hit.expiresAt > now) {
    return Promise.resolve(hit.value);
  }
  if (hit?.promise) return hit.promise;

  const promise = fetcher()
    .then((value) => {
      store.set(key, { value, expiresAt: Date.now() + staleMs });
      return value;
    })
    .catch((error) => {
      const current = store.get(key) as CacheEntry<T> | undefined;
      if (current?.promise === promise) {
        if (current.value !== undefined) {
          store.set(key, { value: current.value, expiresAt: current.expiresAt });
        } else {
          store.delete(key);
        }
      }
      throw error;
    });

  store.set(key, {
    value: hit?.value,
    expiresAt: hit?.expiresAt ?? 0,
    promise,
  });
  return promise;
}

export function invalidateSessionQuery(key: string) {
  store.delete(key);
}

export function invalidateSessionQueries(prefix: string) {
  for (const key of store.keys()) {
    if (key === prefix || key.startsWith(`${prefix}:`)) store.delete(key);
  }
}

/** Test helper / logout hook: drop the entire in-memory session cache. */
export function clearSessionQueryCache() {
  store.clear();
}
