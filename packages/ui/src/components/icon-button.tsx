import { Slot } from "radix-ui";
import type * as React from "react";
import { inkHoverClassName } from "../internal/control-styles";
import { toneColorClassName, tonePillClassName } from "../internal/tone-styles";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { Tooltip } from "./tooltip";

type ToggleProps =
  | { pressed?: undefined; pressedLabel?: undefined }
  | { pressed: boolean; pressedLabel: string };

type IconButtonProps = Omit<React.ComponentProps<typeof Button>, "aria-label" | "aria-pressed"> &
  ToggleProps & {
    label: string;
    /** A longer explanation than the label, shown on hover and focus; the label stays the accessible name. */
    tooltip?: React.ReactNode;
    tooltipSide?: React.ComponentProps<typeof Tooltip>["side"];
    /** A dot in the corner for something unseen, such as unread notifications; say so in the label too. */
    indicator?: boolean;
    /** A number in the corner, such as applied filters; say it in the label too. */
    count?: number;
    /** `warning` tints the button to flag that its action is due, such as a rerun after the rules changed. */
    tone?: "default" | "warning";
  };

const warningToneClassName = cn(
  "border-transparent shadow-none",
  tonePillClassName,
  toneColorClassName.warning,
);

const countClassName =
  "pointer-events-none absolute -top-0.75 -right-0.75 grid h-5.5 min-w-5.5 place-items-center rounded-full bg-brand-strong px-1.5 text-sm font-semibold text-primary-foreground tabular-nums ring-2 ring-surface";

// Toggles name the next action ("Show filters" / "Hide filters") instead of setting aria-pressed:
// a label that already states the result would be read as "Hide filters, pressed".
function IconButton({
  label,
  pressed,
  pressedLabel,
  tooltip,
  tooltipSide,
  indicator = false,
  count,
  tone = "default",
  variant = "secondary",
  size,
  asChild,
  type,
  className,
  children,
  ...props
}: IconButtonProps) {
  const currentLabel = pressed ? pressedLabel : label;
  const toggleVariant = pressed ? "default" : "secondary";
  const currentVariant = pressed === undefined ? (variant ?? "secondary") : toggleVariant;
  const hasCount = count !== undefined && count > 0;
  // A row's dots menu keeps Button's 28px `dots` size; a dots menu beside header buttons passes an icon size.
  const currentSize = size ?? (variant === "dots" ? "default" : "icon");
  return (
    <Tooltip content={tooltip ?? currentLabel} side={tooltipSide}>
      <Button
        aria-label={currentLabel}
        variant={currentVariant}
        size={currentSize}
        asChild={asChild}
        type={asChild ? type : (type ?? "button")}
        data-tone={tone === "default" ? undefined : tone}
        className={cn(
          inkHoverClassName,
          tone === "warning" && warningToneClassName,
          (indicator || hasCount) && "relative",
          className,
        )}
        {...props}
      >
        <Slot.Slottable>{children}</Slot.Slottable>
        {indicator ? (
          <span
            aria-hidden
            data-slot="icon-button-indicator"
            className="pointer-events-none absolute top-0.5 right-0.5 size-2 rounded-full bg-info ring-2 ring-surface"
          />
        ) : null}
        {hasCount ? (
          <span aria-hidden data-slot="icon-button-count" className={countClassName}>
            {count}
          </span>
        ) : null}
      </Button>
    </Tooltip>
  );
}

export { IconButton };
