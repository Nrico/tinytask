import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@tinytask/utils";
import { controlStyles } from "./control-styles";

/** Native keyboard/mobile picker, styled like every other TinyTask field. */
export const NativeSelect = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <span className="relative block min-w-0 w-full">
    <select
      ref={ref}
      className={cn(controlStyles, "appearance-none pr-10", className)}
      {...props}
    >
      {children}
    </select>
    <ChevronDown
      aria-hidden="true"
      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
    />
  </span>
));
NativeSelect.displayName = "NativeSelect";
