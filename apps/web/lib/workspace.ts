export type WorkspaceSection = "search" | "answer" | "knowledge";

export interface WorkspaceSectionDefinition {
  id: WorkspaceSection;
  href: string;
  /** Key letter only; UI prefixes with Ctrl/Cmd based on platform. */
  shortcutKey?: string;
}

/**
 * Single source of truth for workspace sections. Normal and mini layouts differ only in presentation.
 */
export const WORKSPACE_SECTIONS: readonly WorkspaceSectionDefinition[] = [
  { id: "search", href: "/search", shortcutKey: "K" },
  { id: "answer", href: "/chat", shortcutKey: "J" },
  { id: "knowledge", href: "/knowledge" },
];

/** English keyboard shortcut label (Ctrl on Windows/Linux, Cmd on macOS). */
export function workspaceShortcutLabel(key: string, platform?: string | null): string {
  const isMac =
    typeof platform === "string"
      ? /mac|iphone|ipad|darwin/i.test(platform)
      : typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.platform || "");
  return isMac ? `Cmd+${key}` : `Ctrl+${key}`;
}

export function isWorkspaceSection(value: unknown): value is WorkspaceSection {
  return value === "search" || value === "answer" || value === "knowledge";
}

export function workspaceSectionFromPathname(pathname: string): WorkspaceSection | null {
  if (pathname === "/search" || pathname.startsWith("/search/")) return "search";
  if (pathname === "/chat" || pathname.startsWith("/chat/")) return "answer";
  if (pathname === "/knowledge" || pathname.startsWith("/knowledge/")) return "knowledge";
  return null;
}

export function workspaceSectionDefinition(section: WorkspaceSection) {
  return WORKSPACE_SECTIONS.find((item) => item.id === section)!;
}
