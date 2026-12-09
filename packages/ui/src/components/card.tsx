import { ArrowUpRight } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { controlSquareClassName } from "../internal/control-styles";
import {
  type FieldtripColor,
  familyClassName,
  type Tone,
  toneColorClassName,
} from "../internal/tone-styles";
import { tileSurfaceClassName } from "../lib/surface";
import { cn } from "../lib/utils";

type CardProps = ComponentProps<"div"> & {
  /** Renders the child element instead of a div; a link or button child lifts on hover and takes the focus ring, for a grid of cards that open something. */
  asChild?: boolean;
  /** A tinted tile in a status or brand tone, for the one figure that stands out (an internal rate in `brand`). */
  tone?: Tone;
  /** A brand family for an app's own category (`color="mauve"`): it tints the tile like `tone`. */
  color?: FieldtripColor;
  /** The one emphasis card of a page: the family's base with its on-colour, or ink when neither `tone` nor `color` is set. */
  solid?: boolean;
};

function surfaceClassName({ tone, color, solid }: Pick<CardProps, "tone" | "color" | "solid">) {
  const family = color ? familyClassName[color] : tone && toneColorClassName[tone];
  if (solid) return cn("surface-solid", family);
  if (family) return cn("surface-tone", family);
  return cn(tileSurfaceClassName, "text-card-foreground");
}

// A card is a tone, not a border: a grey tile on the panel, and a white one inside a grey surface (a
// CardGroup, a CollapsibleSection or another Card), where a grey one would vanish; the fills of its
// controls and chips follow it. A link card stays flat on hover: it draws an edge, like every filled
// control, and its CardArrow turns ink. Content starts at the top, so cards in a row line up on their
// titles; a CardFooter or a section with mt-auto pins to the bottom of a stretched card.
function Card({
  asChild = false,
  tone,
  color,
  solid = false,
  className,
  ...props
}: CardProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="card"
      className={cn(
        "isolate flex min-w-0 flex-col gap-(--gap-lg) rounded-2xl p-(--card-padding)",
        "in-data-[slot=card]:rounded-lg in-data-[slot=card-group]:rounded-lg in-data-[slot=collapsible-section]:rounded-lg",
        "in-data-[slot=card]:p-5 in-data-[slot=card-group]:p-5 in-data-[slot=collapsible-section]:p-5",
        surfaceClassName({ tone, color, solid }),
        // On the card, not on Stat: a Stat centred in a chart or a row must keep its lines together.
        "*:data-[slot=stat]:grow [&>[data-slot=stat]>[data-slot=stat-meta]]:mt-auto",
        "transition-[box-shadow] duration-(--duration-fast) ease-out-expo",
        "[a&,button&]:text-left [a&,button&]:outline-none",
        "[a&,button&]:hover:control-edge [a&,button&]:focus-visible:focus-ring",
        "[a&,button&]:hover:**:data-[slot=card-arrow]:bg-primary [a&,button&]:hover:**:data-[slot=card-arrow]:text-primary-foreground",
        // A CardLink inside a nested card is that card's own, so the card around it neither draws the
        // edge, fills its arrows nor takes the ring. Arbitrary variants, not has-[…]: Tailwind wraps a has-[…]
        // argument in :is(), which drops the :has() anchor and lets any ancestor card match, this one too.
        "has-data-[slot=card-link]:relative",
        "[&:has([data-slot=card-link]:hover):not(:has([data-slot=card]_[data-slot=card-link]:hover))]:control-edge",
        "[&:has([data-slot=card-link]:hover):not(:has([data-slot=card]_[data-slot=card-link]:hover))]:**:data-[slot=card-arrow]:bg-primary",
        "[&:has([data-slot=card-link]:hover):not(:has([data-slot=card]_[data-slot=card-link]:hover))]:**:data-[slot=card-arrow]:text-primary-foreground",
        "[&:has([data-slot=card-link]:focus-visible):not(:has([data-slot=card]_[data-slot=card-link]:focus-visible))]:focus-ring",
        className,
      )}
      {...props}
    />
  );
}

/** Related tiles in one grey group (a profile's facts, a collaboration's figures): every Card in it
 * becomes a white tile. Columns come from the caller (`sm:grid-cols-2`); one by default. */
function CardGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-group"
      className={cn(
        // 3xl is always 10px rounder than a tile's lg, so 10px of padding keeps their corners
        // concentric for any --radius an app picks.
        "surface-muted grid min-w-0 gap-2.5 rounded-3xl p-2.5",
        className,
      )}
      {...props}
    />
  );
}

/** The open arrow of a link card (`Card asChild` or a card with CardLink): a 40px disc that fills with
 * ink while its own card is hovered. It is decorative, since the card's link names where it goes. */
function CardArrow({ className, ...props }: Omit<ComponentProps<"span">, "children">) {
  return (
    <span
      data-slot="card-arrow"
      aria-hidden
      className={cn(
        controlSquareClassName.md,
        "inline-flex shrink-0 items-center justify-center rounded-full bg-control text-secondary-foreground [&_svg]:size-4",
        "transition-[color,background-color] duration-(--duration-fast) ease-out-expo",
        className,
      )}
      {...props}
    >
      <ArrowUpRight />
    </span>
  );
}

type CardLinkProps = ComponentProps<"a"> & {
  /** Renders the child element, such as a router Link, instead of an anchor. */
  asChild?: boolean;
};

/** The card's title as a link whose hit area covers the whole card, so the card opens on a click
 * anywhere while CardAction (a menu, a button) stays clickable above it. */
function CardLink({ asChild = false, className, ...props }: CardLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="card-link"
      className={cn(
        "outline-none after:absolute after:inset-0 after:rounded-2xl",
        "in-data-[slot=card-group]:after:rounded-lg in-data-[slot=collapsible-section]:after:rounded-lg",
        className,
      )}
      {...props}
    />
  );
}

/** Title and description on the left, an optional CardAction pinned top-right. */
function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid min-w-0 auto-rows-min grid-cols-[1fr_auto] items-start gap-x-(--gap-md) gap-y-(--gap-xs)",
        className,
      )}
      {...props}
    />
  );
}

type CardTitleProps = ComponentProps<"h2"> & {
  /** Its level in the page outline: 2 for a card on the page, 3 for a card inside a titled PageSection. */
  level?: 2 | 3 | 4;
};

// A prop, not a level read from context: context would make Card a client component, and apps render
// it from Server Components. h2 by default because PageHeader's h1 is always above it, so it never skips.
function CardTitle({ level = 2, className, ...props }: CardTitleProps) {
  const Heading = `h${level}` as const;
  return (
    <Heading
      data-slot="card-title"
      className={cn("col-start-1 min-w-0 text-heading face-diplomat text-foreground", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("col-start-1 min-w-0 text-sm text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

/** A button, badge or menu in the header's top-right corner. */
function CardAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        // As tall as CardTitle's line, so whatever it holds centres on the title; a taller button
        // overflows it evenly above and below.
        "relative z-10 col-start-2 row-span-2 row-start-1 flex h-[calc(var(--text-heading)*var(--text-heading--line-height))] items-center gap-(--gap-sm) self-start",
        className,
      )}
      {...props}
    />
  );
}

type CardSectionProps = ComponentProps<"div"> & {
  /** Renders the child element, such as a `section` with its own heading, instead of a div. */
  asChild?: boolean;
};

/** One part of a card: a panel's note, its checks, its actions. Spacing separates the sections. */
function CardSection({ asChild = false, className, ...props }: CardSectionProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="card-section"
      className={cn(
        "flex min-w-0 flex-col gap-(--gap-md)",
        className,
      )}
      {...props}
    />
  );
}

type CardFooterProps = ComponentProps<"div"> & {
  /** The buttons share the width in equal columns, the main action first: a decision's paired
   * actions (Approve and Request changes) at the foot of a side card. They stack full width only
   * when the card is too narrow for their labels side by side. */
  fill?: boolean;
};

/** Buttons that end the card, aligned to the end: a form's save, a "View all" link. */
function CardFooter({ fill = false, className, ...props }: CardFooterProps) {
  return (
    <div
      data-slot="card-footer"
      data-fill={fill || undefined}
      className={cn(
        "mt-auto flex flex-wrap items-center justify-end gap-(--gap-sm)",
        // A shared 96px basis, not flex-1: a zero basis floors at padding plus border, so an outline
        // button came out 2px wider than a solid one. Its side padding is only the least room around
        // the label; 12px keeps "Request changes" in an even half of a 360px side card.
        fill && "*:shrink *:grow *:basis-24 *:data-[slot=button]:px-3",
        className,
      )}
      {...props}
    />
  );
}

export {
  Card,
  CardAction,
  CardArrow,
  CardGroup,
  CardLink,
  CardDescription,
  CardFooter,
  CardHeader,
  CardSection,
  CardTitle,
};
