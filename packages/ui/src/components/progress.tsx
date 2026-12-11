import * as React from "react";
import { Progress as ProgressPrimitive } from "radix-ui";

import { cn } from "../lib/utils";

type ProgressProps = React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> & {
  /** A light sweeps along the bar while the job runs, for a bar that only moves when a step ends:
   * between jumps it still shows the job at work. It rests under reduced motion. */
  working?: boolean;
  /** `sm` (6px) for inline running rows; `default` (12px) for standalone progress panels. */
  size?: "sm" | "default";
};

const Progress = React.forwardRef<React.ComponentRef<typeof ProgressPrimitive.Root>, ProgressProps>(
  ({ className, value, working = false, size = "default", ...props }, ref) => (
    <ProgressPrimitive.Root
      ref={ref}
      data-slot="progress"
      data-working={working || undefined}
      data-size={size}
      value={value}
      className={cn(
        "relative w-full overflow-hidden rounded-full bg-track",
        size === "sm" ? "h-1.5" : "h-3",
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="h-full w-full flex-1 rounded-full bg-primary transition-transform duration-(--duration-slow) ease-out-expo"
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
      {working ? (
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 w-2/5 animate-progress-sweep bg-linear-to-r from-transparent via-background/60 to-transparent motion-reduce:hidden"
        />
      ) : null}
    </ProgressPrimitive.Root>
  ),
);
Progress.displayName = ProgressPrimitive.Root.displayName;

export { Progress };
