import { describe, expect, it } from "vitest";

import { serverErrorMessage } from "./client-errors";

const LEGACY_NOT_FOUND = "\u6587\u6863\u4e0d\u5b58\u5728";
const LEGACY_LLM = "\u5c1a\u672a\u914d\u7f6e LLM";
const LEGACY_SOURCE = "\u4fe1\u606f\u6e90\u4e0d\u5b58\u5728";

describe("serverErrorMessage", () => {
  it("returns English server details unchanged", () => {
    expect(serverErrorMessage("not_found", "Document not found", 404, "en-US"))
      .toBe("Document not found");
  });

  it("maps legacy Han implementation text using error codes", () => {
    expect(serverErrorMessage("configuration_error", LEGACY_LLM, 400, "en-US"))
      .toBe("The service is not fully configured. Complete the required settings first.");
    expect(serverErrorMessage("not_found", LEGACY_NOT_FOUND, 404, "en-US"))
      .toBe("The requested resource was not found");
  });

  it("falls back to the HTTP status when the code is not specific", () => {
    expect(serverErrorMessage("error", LEGACY_SOURCE, 404, "en-US"))
      .toBe("The requested resource was not found");
  });
});
