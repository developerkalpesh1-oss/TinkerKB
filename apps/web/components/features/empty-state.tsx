import type { LucideIcon } from "lucide-react";

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

/** Empty state — thin wrapper around shadcn Empty for consistent empty UI. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <Empty className="animate-fade-in rounded-2xl border border-dashed border-[#E5E7EB] bg-card/70 shadow-soft dark:border-border">
      <EmptyHeader>
        <EmptyMedia
          variant="icon"
          className="rounded-2xl bg-[hsl(var(--tk-lavender))] text-primary shadow-soft dark:bg-muted dark:text-foreground"
        >
          <Icon />
        </EmptyMedia>
        <EmptyTitle className="font-display font-semibold tracking-tight">{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}
