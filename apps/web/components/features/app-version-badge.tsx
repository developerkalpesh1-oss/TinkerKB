import packageMetadata from "@/package.json";

export const APP_VERSION = packageMetadata.version;

export function AppVersionBadge() {
  return (
    <span
      aria-label={`SAG version ${APP_VERSION}`}
      className="shrink-0 rounded-full bg-[hsl(var(--tk-lavender))] px-2 py-0.5 text-[10px] font-semibold leading-none text-[hsl(var(--tk-violet-deep))]"
    >
      v{APP_VERSION}
    </span>
  );
}
