import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { toneColorClassName } from "../internal/tone-styles";
import { tileSurfaceClassName } from "../lib/surface";
import { cn } from "../lib/utils";

// A toned alert is a filled panel in its family's light tint with ink text: colour arrives as a fill,
// never a line. surface-tone turns a secondary Button in AlertAction white.
const TONED = "surface-tone";

const alertVariants = cva(
  [
    "relative grid w-full grid-cols-[0_1fr] items-start gap-y-1 rounded-lg px-5 py-4 text-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:text-current",
    // The icon centres on the first text line: the title and the description share the alert's
    // text-sm, so the icon's 1lh is that line.
    "[&>svg]:mt-[calc(0.5lh-0.5rem)]",
    "has-[>[data-slot=alert-description]]:*:data-[slot=alert-action]:row-[1/span_2]",
    "has-[>[data-slot=alert-action]]:not-has-[>[data-slot=alert-description]]:items-center has-[>[data-slot=alert-action]]:not-has-[>[data-slot=alert-description]]:[&>svg]:mt-0",
  ],
  {
    variants: {
      variant: {
        default: cn(
          tileSurfaceClassName,
          "text-card-foreground [&>svg]:text-muted-foreground [&_[data-slot=alert-action]_[data-variant=secondary]]:shadow-[inset_0_0_0_1px_var(--color-border)]",
        ),
        info: cn(TONED, toneColorClassName.info),
        success: cn(TONED, toneColorClassName.success),
        warning: cn(TONED, toneColorClassName.warning),
        destructive: cn(TONED, toneColorClassName.destructive),
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

// Only problems interrupt the reader: an assertive alert inserted after data loads cuts off what
// the screen reader was saying, which a static info or success banner has no reason to do.
const ALERT_ROLE: Record<NonNullable<VariantProps<typeof alertVariants>["variant"]>, string | undefined> = {
  default: undefined,
  info: "status",
  success: "status",
  warning: "alert",
  destructive: "alert",
};

/** An inline message. Lead with a lucide icon as the first child. A toned variant fills the frame with its family's light tint and sets the icon, title and description in ink; the neutral default keeps a muted icon and description. An action is a `secondary` Button, white on a toned alert. Pass `role` to override the live-region role the variant picks. */
function Alert({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      data-variant={variant}
      role={ALERT_ROLE[variant ?? "default"]}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("col-start-2 min-h-4 text-sm font-medium text-pretty", className)}
      {...props}
    />
  );
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-2 grid justify-items-start gap-1 text-sm text-muted-foreground [&_p]:leading-relaxed",
        className,
      )}
      {...props}
    />
  );
}

/** A button or link at the end of the alert, centred against the title and description. */
function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn(
        "col-start-3 row-start-1 ml-(--gap-md) flex items-center gap-(--gap-sm) self-center",
        className,
      )}
      {...props}
    />
  );
}

export { Alert, AlertAction, AlertDescription, AlertTitle };
