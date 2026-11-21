import type { OpenRouterModelOption } from "./types";

export function filterOpenRouterModels(
  models: OpenRouterModelOption[],
  {
    query = "",
    vendor = "",
  }: {
    query?: string;
    vendor?: string;
  } = {},
): OpenRouterModelOption[] {
  const needle = query.trim().toLowerCase();
  const vendorKey = vendor.trim().toLowerCase();
  return models.filter((model) => {
    if (vendorKey && model.vendor.toLowerCase() !== vendorKey) return false;
    if (!needle) return true;
    const haystack = `${model.id} ${model.name} ${model.vendor}`.toLowerCase();
    return haystack.includes(needle);
  });
}

export function openRouterVendors(models: OpenRouterModelOption[]): string[] {
  const seen = new Set<string>();
  const vendors: string[] = [];
  for (const model of models) {
    const key = model.vendor.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    vendors.push(model.vendor);
  }
  return vendors;
}
