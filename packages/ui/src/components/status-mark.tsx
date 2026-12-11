import type { ComponentProps, ReactNode } from "react";
import {
  toneColorClassName,
  tonePillClassName,
  toneSolidClassName,
} from "../internal/tone-styles";
import { cn } from "../lib/utils";

type StatusMarkTone = "success" | "warning" | "info" | "destructive" | "neutral";

// The icon takes the tone's readable pair, not its base, as Trace's marks do: an icon needs 3:1
// on its tint, and warning's yellow base does not reach it.
const ICON_TONE: Record<StatusMarkTone, string> = {
  success: "text-success-foreground",
  warning: "text-warning-foreground",
  info: "text-info-foreground",
  destructive: "text-destructive",
  neutral: "text-muted-foreground",
};

const SIZE = {
  sm: "size-7 [&>svg]:size-3.5",
  md: "size-9 [&>svg]:size-4.5",
  lg: "size-11 [&>svg]:size-5",
} as const;

type StatusMarkProps = Omit<ComponentProps<"span">, "children"> & {
  /** A lucide icon for what the mark says: a flag, a question, a check. */
  children: ReactNode;
  tone?: StatusMarkTone;
  /** Read out in place of the icon ("Flagged"); without it the mark is decoration beside words that say it. */
  label?: string;
  /** `sm` (28px) in a list row, `md` (36px) before a 16px title, `lg` (44px) before a heading. */
  size?: keyof typeof SIZE;
  /** The tone's base with its on-colour, for the marks that must lead a list: a flagged finding
   * stands out over the unsure ones beside it. */
  solid?: boolean;
};

/** A round mark in a status tone with an icon, before what it rates: a finding, a check, a notice. */
function StatusMark({
  children,
  tone = "neutral",
  label,
  size = "md",
  solid = false,
  className,
  ...props
}: StatusMarkProps) {
  return (
    <span
      data-slot="status-mark"
      data-tone={tone}
      data-solid={solid || undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full [&>svg]:shrink-0",
        toneColorClassName[tone],
        solid ? toneSolidClassName : cn(tonePillClassName, ICON_TONE[tone]),
        SIZE[size],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export { StatusMark };
export type { StatusMarkTone };
