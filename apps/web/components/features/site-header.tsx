"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { Compass, Home, TriangleAlert } from "lucide-react";

import { PRODUCT_NAME } from "@/lib/branding";
import {
  workspaceSectionFromPathname,
} from "@/lib/workspace";
import { useApp } from "@/components/features/app-shell";
import { ThemeToggle } from "@/components/features/theme-toggle";
import { WindowModeToggle } from "@/components/features/window-mode-toggle";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";

function sectionLabel(
  pathname: string,
  labels: { search: string; answer: string; knowledge: string; settings: string },
): string {
  const workspaceSection = workspaceSectionFromPathname(pathname);
  if (workspaceSection) return labels[workspaceSection];
  if (pathname === "/settings" || pathname.startsWith("/settings/")) return labels.settings;
  return PRODUCT_NAME;
}

export function SiteHeader() {
  const t = useTranslations("SiteHeader");
  const nav = useTranslations("Navigation");
  const pathname = usePathname();
  const {
    capabilities,
    enterExploreMode,
    toggleWindowMode,
    windowMode,
    windowScalingEnabled,
  } = useApp();
  const label = sectionLabel(pathname, {
    search: nav("search"),
    answer: nav("answer"),
    knowledge: nav("knowledge"),
    settings: nav("settings"),
  });
  const modelMissing = Boolean(capabilities && !capabilities.llm_configured);
  const selectedModel = capabilities?.llm_model?.trim();

  return (
    <div className="sticky top-0 z-10 shrink-0">
      <header className="flex h-14 items-center gap-2 border-b border-border/70 bg-card/70 px-3 backdrop-blur-md sm:h-[3.75rem] sm:gap-3 sm:px-6">
        <SidebarTrigger className="size-9 shrink-0 rounded-[12px] border border-border bg-card shadow-soft" />
        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="gap-1.5 rounded-full border border-border bg-card px-2 py-1 text-xs font-medium shadow-soft sm:text-sm">
            <BreadcrumbItem className="hidden sm:block">
              <BreadcrumbLink asChild>
                <Link
                  href="/chat"
                  className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
                >
                  <Home className="size-3.5" aria-hidden />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em]">
                    {PRODUCT_NAME}
                  </span>
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden text-muted-foreground sm:block" />
            <BreadcrumbItem>
              <BreadcrumbPage className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                {label}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          {modelMissing && (
            <Link
              href="/settings"
              className="hidden h-9 items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100 sm:inline-flex dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
            >
              <TriangleAlert className="size-3.5" />
              {t("modelNotConfigured")}
            </Link>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="hidden h-9 gap-1.5 rounded-full border-border bg-card px-3.5 text-xs font-semibold shadow-soft sm:inline-flex"
            onClick={() => enterExploreMode()}
            aria-label={t("enterExploreAria")}
            title={t("enterExplore")}
          >
            <Compass className="size-3.5" aria-hidden />
            {t("exploreMode")}
          </Button>
          <ThemeToggle className="rounded-[12px]" />
          <WindowModeToggle
            enabled={windowScalingEnabled}
            mode={windowMode}
            onToggle={toggleWindowMode}
          />
        </div>
      </header>

      {modelMissing && (
        <div className="px-3 pb-3 pt-2 sm:px-6">
          <div className="flex flex-col gap-3 rounded-[1.25rem] border border-amber-200/90 bg-[#FFF8E8] px-3.5 py-3 shadow-soft sm:flex-row sm:items-center sm:gap-4 sm:px-4 dark:border-amber-500/20 dark:bg-amber-500/10">
            <TriangleAlert className="hidden size-5 shrink-0 text-amber-500 dark:text-amber-400 sm:block" aria-hidden />
            <p className="min-w-0 flex-1 text-sm font-medium leading-snug text-amber-950 dark:text-amber-100 sm:text-[15px]">
              {selectedModel
                ? t("configureModelBannerNamed", { model: selectedModel })
                : t("configureModelBanner")}
            </p>
            <Button
              asChild
              size="sm"
              className="h-9 shrink-0 rounded-full bg-tk-gradient px-4 text-xs font-semibold text-white shadow-soft"
            >
              <Link href="/settings">{t("configureModelCta")}</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
