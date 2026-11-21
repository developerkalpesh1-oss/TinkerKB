"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useParams, usePathname } from "next/navigation";

import { DEFAULT_AGENT_AVATAR } from "@/lib/branding";
import { useApp } from "@/components/features/app-shell";
import {
  useConversationIndex,
  useConversationRuntime,
  useConversationSession,
} from "@/components/features/chat/conversation-provider";
import { HeroAiArt } from "@/components/features/hero-ai-art";
import { PetHeadAvatar } from "@/components/features/pet-head-avatar";
import { Skeleton } from "@/components/ui/skeleton";

const ConversationPanel = dynamic(
  () =>
    import("@/components/features/chat/conversation-panel").then((module) => ({
      default: module.ConversationPanel,
    })),
  {
    ssr: false,
    loading: () => <ChatPanelSkeleton />,
  },
);

function ChatPanelSkeleton() {
  return (
    <div className="flex h-full min-h-0 flex-col gap-4 p-6">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-4">
        <Skeleton className="mx-auto h-10 w-48 rounded-full" />
        <Skeleton className="mx-auto h-4 w-72" />
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      </div>
      <Skeleton className="mx-auto h-14 w-full max-w-3xl rounded-2xl" />
    </div>
  );
}

/** Chat entry; shares conversation data with mini Q&A while keeping the full workbench shell. */
export default function ChatPage() {
  const t = useTranslations("ChatPage");
  const { id } = useParams<{ id?: string | string[] }>();
  const pathname = usePathname();
  const { agent, appMode } = useApp();
  const runtime = useConversationRuntime();
  const index = useConversationIndex();
  const routeThreadId =
    (Array.isArray(id) ? id[0] : id) ?? pathname.match(/^\/chat\/([^/]+)/)?.[1] ?? null;
  // The sidebar selects a draft before navigating. Derive the displayed session
  // from the shared runtime so that selection survives page unmounts and streams.
  const sessionId = routeThreadId
    ? index.sessions.find((entry) => entry.threadId === routeThreadId)?.sessionId ?? null
    : index.activeSessionId;
  const session = useConversationSession(sessionId);

  React.useEffect(() => {
    if (routeThreadId) {
      runtime.forThread(routeThreadId, { activate: true });
      return;
    }
    if (!runtime.getIndexSnapshot().activeSessionId) {
      runtime.createDraft({ activate: true });
    }
  }, [routeThreadId, runtime]);

  React.useEffect(() => {
    const threadId = session?.threadId;
    if (!threadId || routeThreadId) return;
    // A newer selection must not be overwritten by an effect from the old chat.
    if (runtime.getIndexSnapshot().activeSessionId !== sessionId) return;
    const nextPath = `/chat/${threadId}`;
    if (window.location.pathname === nextPath) return;
    // Avoid route unmount so streaming after thread creation stays on the same runtime.
    window.history.replaceState(window.history.state, "", nextPath);
    window.dispatchEvent(new Event("sag:pathchange"));
  }, [routeThreadId, runtime, sessionId, session?.threadId]);

  const glyph = agent?.avatar || DEFAULT_AGENT_AVATAR;
  const avatarNode = React.useMemo(
    () => <PetHeadAvatar face={glyph} size="sm" className="mt-0.5" />,
    [glyph],
  );
  const heroNode = React.useMemo(() => <HeroAiArt />, []);

  if (!agent || !sessionId || !session) {
    return <ChatPanelSkeleton />;
  }

  return (
    <div className="h-full min-h-0">
      <ConversationPanel
        key={sessionId}
        sessionId={sessionId}
        active={appMode === "normal"}
        avatarNode={avatarNode}
        heroNode={heroNode}
        emptyTitle={t("emptyTitle", { name: agent.name })}
        suggestions={[
          t("suggestionSummary"),
          t("suggestionConclusions"),
          t("suggestionTimeline"),
        ]}
        emptyHint={t("emptyHint")}
        placeholder={t("placeholder", { name: agent.name })}
      />
    </div>
  );
}
