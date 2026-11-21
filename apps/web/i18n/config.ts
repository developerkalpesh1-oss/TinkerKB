export const locales = ["en-US"] as const;

export type AppLocale = (typeof locales)[number];

export const defaultLocale: AppLocale = "en-US";
export const localeCookieName = "sag_locale";
export const localeCookieMaxAge = 60 * 60 * 24 * 365;

export function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === "string" && locales.includes(value as AppLocale);
}

/** Always resolve to English; Accept-Language is ignored. */
export function localeFromAcceptLanguage(_value?: string | null): AppLocale {
  return defaultLocale;
}

export function localeDocumentTag(locale: AppLocale): string {
  return locale;
}
