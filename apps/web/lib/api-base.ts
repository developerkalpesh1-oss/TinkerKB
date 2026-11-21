const DEFAULT_API_BASE = "http://localhost:8000";

/** Keep the configured API port when rewriting localhost → LAN hostname. */
export function resolveConfiguredApiPort(configured?: string): string {
  if (!configured) return "8000";
  try {
    const { port, protocol } = new URL(configured);
    if (port) return port;
    return protocol === "https:" ? "443" : "80";
  } catch {
    return "8000";
  }
}

/** When the app is opened via LAN IP, point the API at the same host (keeping the configured port). */
export function resolveApiBase(configured?: string): string {
  if (typeof window !== "undefined") {
    if (window.sagDesktop?.isDesktop && window.sagDesktop.apiBase) {
      return window.sagDesktop.apiBase;
    }
    const { protocol, hostname } = window.location;
    const isLocalHost = hostname === "localhost" || hostname === "127.0.0.1";
    if (!isLocalHost) {
      const pointsToLocal =
        !configured ||
        configured.includes("localhost") ||
        configured.includes("127.0.0.1");
      if (pointsToLocal) {
        return `${protocol}//${hostname}:${resolveConfiguredApiPort(configured)}`;
      }
    }
  }
  return configured || DEFAULT_API_BASE;
}
