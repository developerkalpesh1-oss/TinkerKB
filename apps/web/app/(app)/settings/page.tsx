"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";

import { AccountSettings } from "@/components/features/account-settings";
import { AppearanceSettings } from "@/components/features/appearance-settings";
import { PageHeader } from "@/components/features/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  SETTINGS_PAGE,
  SETTINGS_TABS,
  resolveSettingsTab,
  settingsTabHref,
} from "@/lib/settings-config";
import {
  useUniverseEntityCategories,
  useUniverseViewPreferences,
} from "@/lib/universe-view-preferences";

const tabTriggerClassName =
  "h-10 shrink-0 gap-2 rounded-full border border-transparent px-3.5 py-0 text-sm font-medium text-muted-foreground shadow-none " +
  "data-[state=active]:border-primary/15 data-[state=active]:bg-[hsl(var(--tk-lavender))] data-[state=active]:text-secondary-foreground data-[state=active]:shadow-soft " +
  "dark:data-[state=active]:bg-secondary";

function SettingsTabFallback({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-card/60 px-4 py-8 text-sm text-muted-foreground shadow-soft dark:border-border">
      {label}
    </div>
  );
}

const AgentSettingsCard = dynamic(
  () => import("@/components/features/agent-settings-card").then((m) => m.AgentSettingsCard),
  { loading: () => <SettingsTabFallback label="…" /> },
);
const ModelConfigForm = dynamic(
  () => import("@/components/features/model-config-form").then((m) => m.ModelConfigForm),
  { loading: () => <SettingsTabFallback label="…" /> },
);
const KnowledgeConfigForm = dynamic(
  () => import("@/components/features/knowledge-config-form").then((m) => m.KnowledgeConfigForm),
  { loading: () => <SettingsTabFallback label="…" /> },
);
const McpSettingsCard = dynamic(
  () => import("@/components/features/mcp-settings-card").then((m) => m.McpSettingsCard),
  { ssr: false },
);
const DshServiceSettings = dynamic(
  () => import("@/components/features/dsh-service-settings").then((m) => m.DshServiceSettings),
  { ssr: false },
);
const ClientAccessSettings = dynamic(
  () => import("@/components/features/client-access-settings").then((m) => m.ClientAccessSettings),
  { ssr: false },
);
const McpServiceSettings = dynamic(
  () => import("@/components/features/mcp-service-settings").then((m) => m.McpServiceSettings),
  { ssr: false },
);
const DiagnosticsSettings = dynamic(
  () => import("@/components/features/diagnostics-settings").then((m) => m.DiagnosticsSettings),
  { ssr: false },
);
const UniverseViewSettings = dynamic(
  () =>
    import("@/components/features/universe-view-settings-panel").then(
      (m) => m.UniverseViewSettings,
    ),
  { ssr: false },
);

function GraphSettings() {
  const entityCategories = useUniverseEntityCategories();
  const { preferences, updatePreferences, resetPreferences } =
    useUniverseViewPreferences();

  return (
    <UniverseViewSettings
      preferences={preferences}
      onChange={updatePreferences}
      onReset={resetPreferences}
      entityCategories={entityCategories}
    />
  );
}

function SettingsPageContent() {
  const t = useTranslations("Settings");
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = resolveSettingsTab(searchParams.get("tab"));
  const section = searchParams.get("section");

  React.useEffect(() => {
    const selector =
      activeTab === "agent" && section === "appearance"
        ? '[data-settings-section="assistant-appearance"]'
        : activeTab === "knowledge" && section === "document-processing"
          ? '[data-settings-section="document-processing"]'
          : null;
    if (!selector) return;
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        const target = document.querySelector<HTMLElement>(selector);
        target?.scrollIntoView({ behavior: "smooth", block: "start" });
        target?.focus({ preventScroll: true });
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, [activeTab, section]);

  return (
    <div className="flex w-full flex-col gap-6 p-4 md:p-6">
      <div className="tk-ambient-panel flex w-full flex-col gap-6 overflow-hidden p-4 sm:p-5">
        <PageHeader
          title={t(SETTINGS_PAGE.titleKey)}
          description={t(SETTINGS_PAGE.descriptionKey)}
        />

        <Tabs
          value={activeTab}
          onValueChange={(value) => {
            router.replace(settingsTabHref(resolveSettingsTab(value)), { scroll: false });
          }}
          className="flex w-full flex-col gap-6"
        >
          <TabsList
            aria-label={t("categoriesAria")}
            className="h-auto min-h-12 w-full shrink-0 flex-nowrap justify-start gap-1.5 overflow-x-auto rounded-2xl border border-[#E5E7EB] bg-card/90 p-1.5 shadow-soft backdrop-blur-sm dark:border-border"
          >
            {SETTINGS_TABS.map(({ value, labelKey, icon: Icon }) => (
              <TabsTrigger key={value} value={value} className={tabTriggerClassName}>
                <Icon className="size-4" />
                {t(`tabs.${labelKey}`)}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="account" className="m-0 w-full animate-fade-in">
            <AccountSettings />
          </TabsContent>

          <TabsContent value="agent" className="m-0 w-full animate-fade-in">
            <AgentSettingsCard />
          </TabsContent>

          <TabsContent value="model" className="m-0 w-full animate-fade-in">
            <ModelConfigForm />
          </TabsContent>

          <TabsContent value="knowledge" className="m-0 w-full animate-fade-in">
            <KnowledgeConfigForm />
          </TabsContent>

          <TabsContent value="integrations" className="m-0 w-full animate-fade-in">
            <div className="flex flex-col gap-6">
              <McpSettingsCard />
              <DshServiceSettings />
              <ClientAccessSettings />
              <McpServiceSettings />
            </div>
          </TabsContent>

          <TabsContent value="appearance" className="m-0 w-full animate-fade-in">
            <AppearanceSettings />
          </TabsContent>

          <TabsContent value="graph" className="m-0 w-full animate-fade-in">
            <GraphSettings />
          </TabsContent>

          <TabsContent value="diagnostics" className="m-0 w-full animate-fade-in">
            <DiagnosticsSettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const t = useTranslations("Settings");
  return (
    <React.Suspense
      fallback={(
        <div className="flex w-full flex-col p-4 text-sm text-muted-foreground md:p-6">
          {t("loading")}
        </div>
      )}
    >
      <SettingsPageContent />
    </React.Suspense>
  );
}
