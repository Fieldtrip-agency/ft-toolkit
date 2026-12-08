import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { controlHeightClassName } from "../internal/control-styles";
import {
  sharedTintCapClassName,
  toneColorClassName,
  toneSolidClassName,
  toneTextClassName,
  toneTintClassName,
} from "../internal/tone-styles";
import { cn } from "../lib/utils";

const TONED = cn(toneTintClassName, "[a&]:hover:bg-tone-tint-hover", toneTextClassName);
const NEUTRAL = "bg-chip text-muted-foreground [a&]:hover:bg-tone-tint-hover";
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
          "bg-chip text-foreground [a&]:hover:bg-tone-tint-hover",
          toneColorClassName.neutral,
        ),
        /** @deprecated Tags are `secondary`. Removed once Pool's last `outline` badges move. */
        outline:
          "border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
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
      // A yellow solid dark enough for white text drifts 12.5° off its hue, so warning keeps its tint.
      { variant: "warning", solid: true, class: TONED },
      { variant: "neutral", solid: false, class: NEUTRAL },
      { variant: ["success", "info", "destructive", "neutral"], solid: true, class: SOLID },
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
  // The yellow sinks into its own tint (1.01:1 on the hover step) and the solid drifts 12.5° off yellow,
  // so the dot takes the ink, like its text.
  warning: "bg-tone-ink",
};

type BadgeProps = React.ComponentProps<"span"> &
  Omit<VariantProps<typeof badgeVariants>, "solid"> & {
    asChild?: boolean;
    /** With a status tone or `color`: a filled pill for the one item that stands out, such as the current cycle's "Now". Warning has no solid and keeps its tint; never pass a yellow `color` either: a yellow solid drifts 12.5° off its hue. */
    solid?: boolean;
    dot?: boolean;
    /** A CSS colour for an app's own category (`var(--color-turn-people)`): it sets the tint, the text and the dot, in place of the variant's. */
    color?: string;
  };

function Badge({
  className,
  variant = "default",
  size = "md",
  solid = false,
  dot = false,
  asChild = false,
  color,
  style,
  children,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span";
  const filled = solid && (Boolean(color) || variant !== "warning");

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      data-size={size}
      className={cn(
        badgeVariants({ variant: color ? null : variant, size, solid: filled }),
        color && cn(filled ? SOLID : TONED, sharedTintCapClassName),
        className,
      )}
      style={color ? ({ "--tone": color, ...style } as React.CSSProperties) : style}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden
          data-slot="badge-dot"
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            (!color && VARIANT_DOT[variant ?? "default"]) || (filled ? "bg-current" : "bg-(--tone)"),
          )}
        />
      ) : null}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Comp>
  );
}

export { Badge, badgeVariants };
