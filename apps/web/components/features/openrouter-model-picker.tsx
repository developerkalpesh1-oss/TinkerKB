"use client";

import * as React from "react";
import { Check, ChevronsUpDown, RotateCw, Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { api, ApiError } from "@/lib/api";
import { filterOpenRouterModels, openRouterVendors } from "@/lib/openrouter-models";
import type { OpenRouterModelOption } from "@/lib/types";
import { cn } from "@/lib/utils";

interface OpenRouterModelPickerProps {
  value: string;
  disabled?: boolean;
  apiKey: string;
  baseUrl: string;
  placeholder?: string;
  onChange: (model: OpenRouterModelOption) => void;
  onCustomChange: (modelId: string) => void;
}

export function OpenRouterModelPicker({
  value,
  disabled = false,
  apiKey,
  baseUrl,
  placeholder,
  onChange,
  onCustomChange,
}: OpenRouterModelPickerProps) {
  const t = useTranslations("ModelConfig");
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [catalog, setCatalog] = React.useState<OpenRouterModelOption[]>([]);
  const [vendor, setVendor] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const requestId = React.useRef(0);
  const credentialsKey = `${apiKey.trim()}::${baseUrl.trim()}`;

  const vendors = React.useMemo(() => openRouterVendors(catalog), [catalog]);
  const models = React.useMemo(
    () =>
      filterOpenRouterModels(catalog, {
        query,
        vendor: vendor === "all" ? "" : vendor,
      }),
    [catalog, query, vendor],
  );
  const selected = React.useMemo(
    () => catalog.find((model) => model.id === value) ?? null,
    [catalog, value],
  );

  const load = React.useCallback(
    async (refresh = false) => {
      const id = ++requestId.current;
      setLoading(true);
      setError(null);
      try {
        // Fetch the full live catalog once; search/vendor filters stay client-side.
        const result = await api.listOpenRouterModels({
          api_key: apiKey.trim() || undefined,
          base_url: baseUrl.trim() || undefined,
          refresh,
        });
        if (id !== requestId.current) return;
        setCatalog(result.models);
      } catch (err) {
        if (id !== requestId.current) return;
        setCatalog([]);
        setError(err instanceof ApiError ? err.message : t("openrouterModelsFailed"));
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [apiKey, baseUrl, t],
  );

  React.useEffect(() => {
    void load(false);
  }, [credentialsKey, load]);

  React.useEffect(() => {
    if (!open || catalog.length > 0 || loading) return;
    void load(false);
  }, [catalog.length, load, loading, open]);

  function choose(model: OpenRouterModelOption) {
    // Use the catalog object so cmdk cannot lowercase/mutate the model id.
    onChange(model);
    setOpen(false);
  }

  return (
    <div className="grid gap-2">
      <Button
        type="button"
        id="llm-model-picker"
        variant="outline"
        disabled={disabled}
        className="h-9 w-full justify-between px-3 font-normal"
        onClick={() => setOpen(true)}
      >
        <span className="truncate text-left">
          {selected
            ? `${selected.name} · ${selected.id}`
            : value || t("openrouterPickModel")}
        </span>
        <ChevronsUpDown className="size-4 opacity-50" />
      </Button>

      <Input
        id="llm-model"
        value={value}
        disabled={disabled}
        onChange={(event) => onCustomChange(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
      />
      <FieldDescription>{t("openrouterModelDescription")}</FieldDescription>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="z-[80] gap-0 overflow-hidden p-0 sm:max-w-xl">
          <DialogHeader className="border-b px-4 py-3 text-left">
            <DialogTitle>{t("openrouterModelsTitle")}</DialogTitle>
            <DialogDescription>{t("openrouterModelsDescription")}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 border-b px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Field>
              <FieldLabel htmlFor="openrouter-vendor">{t("openrouterVendor")}</FieldLabel>
              <Select
                value={vendor}
                onValueChange={setVendor}
                disabled={loading && vendors.length === 0}
              >
                <SelectTrigger id="openrouter-vendor" aria-label={t("openrouterVendor")}>
                  <SelectValue placeholder={t("openrouterVendorAll")} />
                </SelectTrigger>
                <SelectContent className="z-[90]">
                  <SelectItem value="all">{t("openrouterVendorAll")}</SelectItem>
                  {vendors.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <div className="flex items-end">
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => void load(true)}
              >
                {loading ? <Spinner /> : <RotateCw className="size-4" />}
                {t("openrouterRefresh")}
              </Button>
            </div>
          </div>

          <Command shouldFilter={false} className="rounded-none border-0">
            <CommandInput
              value={query}
              onValueChange={setQuery}
              placeholder={t("openrouterSearchPlaceholder")}
            />
            <CommandList className="max-h-[360px]">
              {loading && catalog.length === 0 ? (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                  <Spinner />
                  {t("openrouterLoading")}
                </div>
              ) : error && catalog.length === 0 ? (
                <div role="alert" className="space-y-3 px-4 py-6 text-sm">
                  <p className="text-destructive">{error}</p>
                  <Button type="button" variant="outline" size="sm" onClick={() => void load(true)}>
                    <RotateCw className="size-4" />
                    {t("retry")}
                  </Button>
                </div>
              ) : (
                <>
                  <CommandEmpty>
                    <div className="flex flex-col items-center gap-2 py-2 text-muted-foreground">
                      <Search className="size-4" />
                      {t("openrouterNoModels")}
                    </div>
                  </CommandEmpty>
                  <CommandGroup
                    heading={t("openrouterMatched", {
                      count: models.length,
                      total: catalog.length,
                    })}
                  >
                    {models.map((model) => (
                      <CommandItem
                        key={model.id}
                        value={`${model.id} ${model.name} ${model.vendor}`}
                        onSelect={() => choose(model)}
                        className="items-start"
                      >
                        <Check
                          className={cn(
                            "mt-0.5 size-4 shrink-0",
                            value === model.id ? "opacity-100" : "opacity-0",
                          )}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-medium">{model.name}</div>
                          <div className="truncate font-mono text-xs text-muted-foreground">
                            {model.id}
                          </div>
                        </div>
                        <div className="ml-2 shrink-0 text-right text-xs text-muted-foreground">
                          <div>{model.vendor}</div>
                          {model.context_length ? (
                            <div>{model.context_length.toLocaleString()} ctx</div>
                          ) : null}
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </div>
  );
}
