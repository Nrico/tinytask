import type { ReactNode } from "react";
import { cn } from "@tinytask/utils";

interface ToolPanelProps {
  title: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Text tools share readable, wrapping toolbars and independently reachable panes. */
export function ToolPanel({
  title,
  actions,
  children,
  className,
}: ToolPanelProps) {
  return (
    <div
      className={cn(
        "tool-panel flex min-h-80 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border bg-background shadow-xs",
        className,
      )}
    >
      <div className="tool-panel-toolbar flex shrink-0 flex-wrap items-center justify-between gap-3 border-b bg-card p-3 sm:p-4">
        <div className="min-w-0 text-sm font-semibold text-foreground">
          {title}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
