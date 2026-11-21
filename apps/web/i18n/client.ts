import { defaultLocale, type AppLocale } from "./config";

/** TinkerKB is English-only; always report en-US. */
export function readClientLocale(): AppLocale {
  return defaultLocale;
}

/** No-op locale persistence; the app stays English-only. */
export function persistLocale(_locale?: AppLocale) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = defaultLocale;
}
