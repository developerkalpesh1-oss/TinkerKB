import { cn } from "@/lib/utils";

/**
 * Soft-violet reference hero art: stacked translucent glass cubes with an "AI" label.
 */
export function HeroAiArt({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative isolate size-[8.5rem] shrink-0 sm:size-[10.5rem]",
        className,
      )}
      aria-hidden
    >
      <div className="absolute inset-[6%] rounded-[32%] bg-gradient-to-br from-sky-300/50 via-violet-300/35 to-indigo-400/40 blur-2xl" />

      {/* Back glass plate */}
      <div
        className="absolute left-[6%] top-[12%] size-[62%] rounded-[1.4rem] border border-white/60 shadow-lift backdrop-blur-[1px]"
        style={{
          background:
            "linear-gradient(145deg, rgba(147,197,253,0.55), rgba(167,139,250,0.35), rgba(88,26,225,0.28))",
          transform: "rotate(18deg)",
        }}
      />

      {/* Mid glass plate */}
      <div
        className="absolute bottom-[10%] right-[4%] size-[56%] rounded-[1.25rem] border border-white/65 shadow-soft backdrop-blur-sm"
        style={{
          background:
            "linear-gradient(160deg, rgba(255,255,255,0.7), rgba(186,230,253,0.45), rgba(117,51,221,0.32))",
          transform: "rotate(-14deg)",
        }}
      />

      {/* Front AI tile */}
      <div
        className="absolute left-1/2 top-[46%] z-10 flex size-[46%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border border-white/75 shadow-lift backdrop-blur-md"
        style={{
          background:
            "linear-gradient(150deg, rgba(255,255,255,0.85), rgba(224,231,255,0.7), rgba(117,51,221,0.45))",
        }}
      >
        <div
          className="flex size-[78%] items-center justify-center rounded-xl text-[0.95rem] font-bold tracking-wide text-white shadow-soft sm:text-base"
          style={{
            background: "linear-gradient(135deg, rgb(117,51,221), rgb(88,26,225))",
          }}
        >
          AI
        </div>
      </div>

      <div className="absolute right-[2%] top-[4%] size-3.5 rotate-12 rounded-lg border border-white/70 bg-sky-300/75 shadow-soft" />
      <div className="absolute bottom-[6%] left-[8%] size-2.5 -rotate-6 rounded-md border border-white/70 bg-violet-400/70 shadow-soft" />
    </div>
  );
}
