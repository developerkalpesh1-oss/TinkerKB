import { expect, test } from "vitest";

import { filterOpenRouterModels, openRouterVendors } from "./openrouter-models";

const models = [
  { id: "openai/gpt-4o-mini", name: "OpenAI: GPT-4o Mini", vendor: "openai", context_length: 128000 },
  { id: "anthropic/claude-sonnet-4", name: "Anthropic: Claude Sonnet 4", vendor: "anthropic", context_length: 200000 },
  { id: "google/gemini-2.5-flash", name: "Google: Gemini 2.5 Flash", vendor: "google", context_length: 1048576 },
];

test("filters OpenRouter models by vendor and search text", () => {
  expect(filterOpenRouterModels(models, { vendor: "openai" }).map((model) => model.id)).toEqual([
    "openai/gpt-4o-mini",
  ]);
  expect(filterOpenRouterModels(models, { query: "flash" }).map((model) => model.id)).toEqual([
    "google/gemini-2.5-flash",
  ]);
});

test("lists unique upstream vendors in catalog order", () => {
  expect(openRouterVendors(models)).toEqual(["openai", "anthropic", "google"]);
});
