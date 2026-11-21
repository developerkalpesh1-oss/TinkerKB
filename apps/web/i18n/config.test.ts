import { describe, expect, it } from "vitest";

import {
  defaultLocale,
  isAppLocale,
  localeDocumentTag,
  localeFromAcceptLanguage,
} from "./config";

describe("locale configuration", () => {
  it("validates only English", () => {
    expect(isAppLocale("en-US")).toBe(true);
    expect(isAppLocale("zh-CN")).toBe(false);
    expect(isAppLocale("fr-FR")).toBe(false);
    expect(isAppLocale(undefined)).toBe(false);
  });

  it.each([
    ["en-US,en;q=0.9,zh-CN;q=0.2", "en-US"],
    ["zh-Hans-CN,zh;q=0.9,en;q=0.5", "en-US"],
    ["fr-FR, en;q=0.8, zh;q=0.9", "en-US"],
    ["zh;q=0, en;q=0.7", "en-US"],
    ["de-DE,fr;q=0.8", defaultLocale],
    ["*;q=0.5", defaultLocale],
    [null, defaultLocale],
  ])("always resolves Accept-Language %s to English", (header, expected) => {
    expect(localeFromAcceptLanguage(header)).toBe(expected);
  });

  it("uses English as the document language", () => {
    expect(localeDocumentTag("en-US")).toBe("en-US");
  });
});
