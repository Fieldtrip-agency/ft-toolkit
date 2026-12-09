import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { controlHeightClassName } from "../internal/control-styles";
import {
  type FieldtripColor,
  familyClassName,
  hasSolid,
  toneColorClassName,
  toneDotClassName,
  tonePillClassName,
  toneSolidClassName,
} from "../internal/tone-styles";
import { cn } from "../lib/utils";

const TONED = cn(tonePillClassName, "[a&]:hover:bg-tone-pill-hover");
const NEUTRAL = "bg-chip text-muted-foreground [a&]:hover:bg-tone-pill-hover";
const SOLID = cn(toneSolidClassName, "[a&]:hover:opacity-90");
const TONE_VARIANTS: Array<"success" | "warning" | "info" | "destructive"> = [
  "success",
  "warning",
  "info",
  "destructive",
];

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border border-transparent align-middle font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:pointer-events-none focus-visible:focus-ring aria-invalid:border-destructive transition-[color,background-color,box-shadow,opacity] duration-(--duration-fast) ease-out-expo overflow-hidden outline-none",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary: cn(
          "bg-chip text-foreground [a&]:hover:bg-tone-pill-hover",
          toneColorClassName.neutral,
        ),
        /** @deprecated Tags are `secondary`. Removed once Pool's last `outline` badges move. */
        outline: cn("bg-chip text-foreground [a&]:hover:bg-tone-pill-hover", toneColorClassName.neutral),
        success: toneColorClassName.success,
        warning: toneColorClassName.warning,
        info: toneColorClassName.info,
        destructive: toneColorClassName.destructive,
        neutral: toneColorClassName.neutral,
      },
      size: {
        sm: "h-5.5 gap-1 px-2 text-sm [&>svg]:size-3",
        md: "h-6.5 gap-1.5 px-2.5 text-sm [&>svg]:size-3.5",
        lg: cn(controlHeightClassName.sm, "gap-1.5 px-3.5 text-sm [&>svg]:size-4"),
      },
      solid: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      { variant: TONE_VARIANTS, solid: false, class: TONED },
      { variant: TONE_VARIANTS, solid: true, class: SOLID },
      { variant: "neutral", class: NEUTRAL },
    ],
    defaultVariants: {
      variant: "default",
      size: "md",
      solid: false,
    },
  },
);

const VARIANT_DOT: Partial<Record<NonNullable<BadgeProps["variant"]>, string>> = {
  default: "bg-primary-foreground",
  secondary: "bg-subtle-foreground",
  outline: "bg-subtle-foreground",
};

type BadgeProps = React.ComponentProps<"span"> &
  Omit<VariantProps<typeof badgeVariants>, "solid"> & {
    asChild?: boolean;
    /** With a status tone or `color`: the family's base with its on-colour, for the one item that stands out, such as the current cycle's "Now". Neutral, orange and olive cannot carry 14px text on their base and keep their pill. */
    solid?: boolean;
    dot?: boolean;
    /** A brand family for an app's own category (`color="mauve"`): it sets the pill and the dot, in place of the variant's. */
    color?: FieldtripColor;
  };

function Badge({
  className,
  variant = "default",
  size = "md",
  solid = false,
  dot = false,
  asChild = false,
  color,
  children,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span";
  const filled = solid && (color ? hasSolid(color) : variant !== "neutral");

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      data-size={size}
      className={cn(
        badgeVariants({ variant: color ? null : variant, size, solid: filled }),
        color && cn(filled ? SOLID : TONED, familyClassName[color]),
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden
          data-slot="badge-dot"
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            (!color && VARIANT_DOT[variant ?? "default"]) || (filled ? "bg-current" : toneDotClassName),
          )}
        />
      ) : null}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Comp>
  );
}

export { Badge, badgeVariants };
