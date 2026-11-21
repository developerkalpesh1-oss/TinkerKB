import assert from "node:assert/strict";
import test from "node:test";

import {
  describeUpdaterError,
} from "../src/updater-error.ts";

test("guides signature-mismatched test builds to the official download", () => {
  const presentation = describeUpdaterError(
    new Error(
      "Code signature at URL file:///tmp/SAG.app/ did not pass validation: "
      + "code requirements were not met",
    ),
  );

  assert.equal(presentation.kind, "signature-mismatch");
  assert.match(presentation.message, /cannot verify the signature on the official update package/);
  assert.match(presentation.detail, /reinstall once/);
  assert.equal(
    presentation.actionUrl,
    "https://github.com/Zleap-AI/SAG/releases",
  );
});

test("keeps an unexpected updater error visible for diagnosis", () => {
  const presentation = describeUpdaterError(new Error("network connection reset"));

  assert.equal(presentation.kind, "generic");
  assert.match(presentation.detail, /network connection reset/);
  assert.equal(presentation.actionUrl, undefined);
});
