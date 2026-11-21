"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import {
  Archive,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  LogOut,
  MessageSquare,
  MessageSquarePlus,
  Plus,
  Settings,
} from "lucide-react";
import { toast } from "sonner";

import { api, ApiError } from "@/lib/api";
import { PRODUCT_NAME } from "@/lib/branding";
import { relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  WORKSPACE_SECTIONS,
  workspaceSectionFromPathname,
  workspaceShortcutLabel,
} from "@/lib/workspace";
import { useApp } from "@/components/features/app-shell";
import { useConversationIndex, useConversationRuntime } from "@/components/features/chat/conversation-provider";
import { useKnowledgeWorkspace } from "@/components/features/knowledge-provider";
import { WorkspaceSectionIcon } from "@/components/features/workspace-section-icon";
import { DesktopUpdateIndicator } from "@/components/features/desktop-update-indicator";
import { AppVersionBadge } from "@/components/features/app-version-badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

function Brand() {
  const t = useTranslations("AppSidebar");
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          className="h-auto items-center gap-3 overflow-visible rounded-2xl border-transparent p-1.5 hover:bg-transparent data-[active=true]:bg-transparent data-[active=true]:shadow-none group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:overflow-hidden group-data-[collapsible=icon]:!p-0"
          tooltip={PRODUCT_NAME}
          asChild
        >
          <Link href="/chat" className="normal-case">
            {/* Icon asset is already a 1:1 rounded tile — do not invert or stretch. */}
            <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[22%] group-data-[collapsible=icon]:size-8">
              <span
                aria-hidden
                className="absolute inset-0 rounded-[22%] bg-[hsl(var(--tk-violet)/0.35)] blur-md group-data-[collapsible=icon]:hidden"
              />
              <Image
                src="/sag-icon.png"
                alt=""
                width={40}
                height={40}
                priority
                aria-hidden="true"
                className="relative size-10 shrink-0 rounded-[22%] object-contain shadow-soft group-data-[collapsible=icon]:size-8"
              />
            </span>
            <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="truncate font-display text-base font-bold tracking-tight sm:text-lg">
                  {PRODUCT_NAME}
                </span>
                <AppVersionBadge />
              </span>
              <span className="truncate text-xs text-muted-foreground">{t("brandTagline")}</span>
            </div>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function NavUser() {
  const t = useTranslations("AppSidebar");
  const { user, logout } = useApp();
  const initial = (user?.name || user?.email || "?").slice(0, 1).toUpperCase();
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              tooltip={user?.name || t("localIdentity")}
              className="h-auto rounded-2xl border border-border/80 bg-card p-2 shadow-soft data-[state=open]:bg-card group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:rounded-xl group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:shadow-none"
            >
              <div className="flex aspect-square size-9 shrink-0 items-center justify-center rounded-xl bg-tk-gradient text-sm font-bold text-white group-data-[collapsible=icon]:size-8">
                {initial}
              </div>
              <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-sm font-semibold">{user?.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {user?.email || t("localIdentity")}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-56 rounded-2xl"
            side="top"
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col">
                <span className="truncate text-sm font-medium">{user?.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {user?.email || t("localIdentity")}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="size-4" />
                {t("identitySettings")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
              <LogOut className="size-4" />
              {t("signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

export function AppSidebar({ contained = false }: { contained?: boolean }) {
  const t = useTranslations("AppSidebar");
  const nav = useTranslations("Navigation");
  const locale = useLocale();
  const routePath = usePathname();
  const router = useRouter();
  const {
    agent,
    threads,
    hasMoreThreads,
    threadsExpanded,
    loadingMoreThreads,
    refreshThreads,
    loadMoreThreads,
    collapseThreads,
    timezone,
  } = useApp();
  const conversationRuntime = useConversationRuntime();
  const conversationIndex = useConversationIndex();
  const { sources, ensureLoaded } = useKnowledgeWorkspace();
  const runningThreads = React.useMemo(
    () =>
      new Set(
        conversationIndex.sessions.flatMap((session) =>
          session.running && session.threadId ? [session.threadId] : [],
        ),
      ),
    [conversationIndex.sessions],
  );

  React.useEffect(() => {
    void ensureLoaded();
  }, [ensureLoaded]);

  const [pathname, setPathname] = React.useState(routePath);
  React.useEffect(() => setPathname(routePath), [routePath]);
  React.useEffect(() => {
    const sync = () => setPathname(window.location.pathname);
    window.addEventListener("sag:pathchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("sag:pathchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  const activeThreadId = pathname.startsWith("/chat/") ? pathname.split("/")[2] : null;

  function startNewConversation() {
    conversationRuntime.createDraft({ activate: true });
    router.push("/chat");
  }

  async function archiveThread(tid: string) {
    if (!agent) return;
    try {
      await api.updateThread(agent.id, tid, { archived: true });
      await refreshThreads();
      if (activeThreadId === tid) router.push("/chat");
      toast.success(t("archived"));
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : t("archiveFailed"));
    }
  }

  async function revealMoreThreads() {
    try {
      await loadMoreThreads();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : t("loadMoreFailed"));
    }
  }

  const activeSection = workspaceSectionFromPathname(pathname);
  const knowledgeCount = sources?.length ?? 0;
  const [conversationsOpen, setConversationsOpen] = React.useState(true);
  const shortcutPlatform =
    typeof navigator !== "undefined" ? navigator.platform : undefined;

  return (
    <Sidebar
      collapsible="icon"
      className={cn(
        "overflow-hidden",
        contained && "absolute",
      )}
    >
      <SidebarHeader className="gap-3 p-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-2 group-data-[collapsible=icon]:p-2">
        <Brand />
        <button
          type="button"
          onClick={startNewConversation}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-tk-gradient text-sm font-semibold text-white shadow-soft transition hover:brightness-105 hover:shadow-lift group-data-[collapsible=icon]:hidden"
        >
          <Plus className="size-4" aria-hidden />
          {t("newChat")}
        </button>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={startNewConversation}
              aria-label={t("newChat")}
              className="hidden size-8 shrink-0 items-center justify-center rounded-full bg-tk-gradient text-white shadow-soft group-data-[collapsible=icon]:flex"
            >
              <Plus className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">{t("newChat")}</TooltipContent>
        </Tooltip>
      </SidebarHeader>
      <SidebarContent className="overflow-hidden px-2 group-data-[collapsible=icon]:overflow-hidden group-data-[collapsible=icon]:px-1">
        <SidebarGroup className="shrink-0 p-0">
          <SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
            {WORKSPACE_SECTIONS.map((item) => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  asChild
                  isActive={activeSection === item.id}
                  tooltip={nav(item.id)}
                  className="h-11 rounded-xl px-3.5 text-sm font-medium group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:[&>span]:hidden"
                >
                  <Link href={item.href}>
                    <WorkspaceSectionIcon section={item.id} />
                    <span>{nav(item.id)}</span>
                    {item.id === "knowledge" && (
                      <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground group-data-[collapsible=icon]:hidden">
                        {knowledgeCount}
                      </span>
                    )}
                    {item.shortcutKey && item.id !== "knowledge" && (
                      <kbd className="ml-auto hidden rounded-md border border-border/80 px-1.5 py-0.5 font-sans text-[10px] font-medium leading-none text-muted-foreground opacity-0 transition-opacity group-hover/menu-item:opacity-100 group-data-[collapsible=icon]:hidden sm:inline-flex">
                        {workspaceShortcutLabel(item.shortcutKey, shortcutPlatform)}
                      </kbd>
                    )}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup className="min-h-0 flex-1 overflow-hidden p-0 group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel className="flex items-center px-1 pr-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <span className="flex-1">{t("conversations")}</span>
            <button
              type="button"
              aria-expanded={conversationsOpen}
              aria-label={conversationsOpen ? t("collapseConversations") : t("expandConversations")}
              onClick={() => setConversationsOpen((open) => !open)}
              className="mr-0.5 grid size-7 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-sidebar-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            >
              {conversationsOpen ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
            </button>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={startNewConversation}
                  aria-label={t("newChat")}
                  className="grid size-7 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-sidebar-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                >
                  <MessageSquarePlus className="size-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">{t("newChat")}</TooltipContent>
            </Tooltip>
          </SidebarGroupLabel>
          {conversationsOpen && (
          <SidebarMenu className="min-h-0 flex-1 gap-1 overflow-y-auto pr-1">
            {threads.length === 0 && (
              <div className="mx-1 flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-[hsl(var(--tk-lavender)/0.55)] px-4 py-7 text-center dark:bg-muted/40">
                <MessageSquare className="size-6 text-muted-foreground" aria-hidden />
                <p className="text-sm leading-snug text-muted-foreground">{t("emptyThreads")}</p>
              </div>
            )}
            {threads.map((thread) => {
              const isLive = runningThreads.has(thread.id);
              return (
                <SidebarMenuItem key={thread.id}>
                  <SidebarMenuButton
                    asChild
                    isActive={thread.id === activeThreadId}
                    className="rounded-xl"
                  >
                    <Link href={`/chat/${thread.id}`} aria-label={thread.title}>
                      <span className="min-w-0 flex-1 truncate">{thread.title}</span>
                      {isLive ? (
                        <Spinner
                          className="size-3 shrink-0 text-muted-foreground"
                          aria-label={t("generating")}
                        />
                      ) : (
                        <span className="ml-2 shrink-0 text-right text-[10px] tabular-nums text-muted-foreground transition-opacity group-focus-within/menu-item:opacity-0 group-hover/menu-item:opacity-0">
                          {relativeTime(thread.updated_at, timezone, locale)}
                        </span>
                      )}
                    </Link>
                  </SidebarMenuButton>
                  {!isLive && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            archiveThread(thread.id);
                          }}
                          aria-label={t("archiveThread")}
                          className="absolute right-2 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded-md text-muted-foreground opacity-0 outline-none transition-[opacity,color,background-color] hover:bg-sidebar-accent hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-sidebar-ring group-hover/menu-item:opacity-100"
                        >
                          <Archive className="size-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="right">{t("archive")}</TooltipContent>
                    </Tooltip>
                  )}
                </SidebarMenuItem>
              );
            })}
            {hasMoreThreads ? (
              <SidebarMenuItem className="pt-1">
                <div className="flex items-center gap-1">
                  <SidebarMenuButton
                    type="button"
                    size="sm"
                    disabled={loadingMoreThreads}
                    aria-label={t("expandMore")}
                    onClick={() => void revealMoreThreads()}
                    className="rounded-xl text-muted-foreground hover:text-foreground"
                  >
                    <span className="min-w-0 flex-1 truncate">
                      {loadingMoreThreads ? t("loading") : t("more")}
                    </span>
                    {loadingMoreThreads ? <Spinner className="size-3.5" /> : <ChevronDown />}
                  </SidebarMenuButton>
                  {threadsExpanded && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-label={t("collapse")}
                          onClick={collapseThreads}
                          className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-sidebar-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                        >
                          <ChevronUp className="size-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="right">{t("collapse")}</TooltipContent>
                    </Tooltip>
                  )}
                </div>
              </SidebarMenuItem>
            ) : threadsExpanded ? (
              <SidebarMenuItem className="pt-1">
                <SidebarMenuButton
                  type="button"
                  size="sm"
                  onClick={collapseThreads}
                  className="rounded-xl text-muted-foreground hover:text-foreground"
                >
                  <span className="min-w-0 flex-1 truncate">{t("collapse")}</span>
                  <ChevronUp />
                </SidebarMenuButton>
              </SidebarMenuItem>
            ) : null}
          </SidebarMenu>
          )}
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="gap-2 p-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-2 group-data-[collapsible=icon]:p-2">
        <SidebarMenu className="group-data-[collapsible=icon]:items-center">
          <DesktopUpdateIndicator />
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname.startsWith("/settings")}
              tooltip={nav("settings")}
              className="h-11 rounded-xl px-3.5 font-medium group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:[&>span]:hidden"
            >
              <Link href="/settings">
                <Settings />
                <span>{nav("settings")}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
