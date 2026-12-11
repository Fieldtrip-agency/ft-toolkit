"use client";

import { type ComponentProps, createContext, type ReactNode, useContext } from "react";
import { panelClassName } from "../lib/surface";
import { cn } from "../lib/utils";

type DescriptionLayout = "inline" | "stacked" | "tiles";
type DescriptionAlign = "start" | "end";
type DescriptionSize = "md" | "sm";

type ListContext = {
  layout: DescriptionLayout;
  align: DescriptionAlign;
  size: DescriptionSize;
  frame: boolean;
  divided: boolean;
};

const ListContext = createContext<ListContext>({
  layout: "inline",
  align: "start",
  size: "md",
  frame: false,
  divided: false,
});

type DescriptionListProps = ComponentProps<"dl"> & {
  /** `inline` a properties list: muted labels in one column, each value beside its label, for a
   * panel or a sheet, and each label above its value where the list is narrower than 20rem, unless
   * `align="end"`; `stacked` the label over the value in a grid of as many columns as fit, for a
   * record's details; `tiles` a few short facts side by side as muted tiles, label over a figure. */
  layout?: DescriptionLayout;
  /** `end` pushes inline values to the right edge, a receipt of amounts that line up on their last digit. */
  align?: DescriptionAlign;
  /** `sm` sets an inline list at the text around it: 14px values in regular weight on 20px lines,
   * for facts inside something small, such as a trace step's details or a popover. */
  size?: DescriptionSize;
  /** Sets the list on a tile, one per section of a sheet or a card. Tiles are their own surfaces and
   * ignore it. */
  frame?: boolean;
  /** Faint rules between the rows of an inline list, each fact in its own lane: a receipt whose values
   * sit far from their labels, on its own `frame` or on the card around it. Ignored unless `inline`. */
  divided?: boolean;
};

const INLINE_COLUMNS = "grid-cols-[auto_minmax(0,1fr)] gap-x-4";
const INLINE_SM = "grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1";

// A divided list's rows share a faint warm rule at a comfortable 44px scan height: the 26px Badge
// line + 9px above and below, so a status pill neither grows its row nor sits off its label.
const DIVIDED_ROWS = "gap-y-0 divide-y divide-foreground/7";

const DIVIDED_ROW = "py-2.25 not-first:pt-2";

const LIST_LAYOUT: Record<DescriptionLayout, string> = {
  inline: cn("grid gap-y-3", INLINE_COLUMNS),
  stacked: "grid grid-cols-[repeat(auto-fill,minmax(min(100%,9rem),1fr))] gap-x-6 gap-y-4",
  tiles: "grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2.5",
};

/** Facts about one record as label and value pairs, separated by spacing; rules only in a divided panel. */
function DescriptionList({
  layout = "inline",
  align = "start",
  size = "md",
  frame = false,
  divided = false,
  className,
  ...props
}: DescriptionListProps) {
  const framed = frame && layout !== "tiles";
  const ruled = divided && layout === "inline";
  const reflows = layout === "inline" && align === "start";
  return (
    <ListContext.Provider value={{ layout, align, size, frame: framed, divided: ruled }}>
      <dl
        data-slot="description-list"
        data-layout={layout}
        data-frame={framed || undefined}
        data-divided={ruled || undefined}
        className={cn(
          "min-w-0",
          reflows && "@container/description-list",
          layout === "inline" && size === "sm" ? INLINE_SM : LIST_LAYOUT[layout],
          ruled && DIVIDED_ROWS,
          framed && panelClassName,
          framed && "rounded-2xl",
          framed &&
            (ruled ? "px-5 py-1.5" : layout === "stacked" ? "gap-2 p-2" : "px-5 py-4.5"),
          className,
        )}
        {...props}
      />
    </ListContext.Provider>
  );
}

type DescriptionItemProps = Omit<ComponentProps<"div">, "children"> & {
  label: ReactNode;
  /** The value; a row whose value is empty (null, false, "") is left out. */
  children?: ReactNode;
  /** Overrides the list's layout for this row: a long note stacked across an inline list. */
  layout?: DescriptionLayout;
  /** Takes the whole row of a stacked grid: a note or a set of tags among short facts. */
  wide?: boolean;
  /** The figure the rows above lead to, last in an inline list: set apart and in medium weight. */
  total?: boolean;
};

// Side by side, label and value share a 26px first line, the height of a Badge: the value is one box
// the dd centres on that line, its first text line is 26px (the rest stay 20px).
// Baselines would not do: a value led by an avatar has no text baseline, and the label sank below it.
function itemClasses(layout: DescriptionLayout, list: ListContext, wide: boolean, total: boolean) {
  // Under 20rem, a sheet's panel on a phone, the value column of a start-aligned list falls to about
  // 150px and prose runs four lines deep, so each label moves above its value. 20rem, not wider: a
  // desktop sheet's panel is 21rem and keeps its lanes. An end-aligned list is a receipt of short
  // values and keeps them at any width.
  const reflows = list.layout === "inline" && list.align === "start";
  if (layout === "inline" && list.size === "sm")
    return {
      row: cn(
        "col-span-full grid grid-cols-subgrid items-start",
        reflows && "@max-[20rem]/description-list:flex @max-[20rem]/description-list:flex-col",
      ),
      label: "max-w-60 text-sm leading-5 text-subtle-foreground",
      value: "font-normal text-pretty",
      content: "",
    };
  if (layout === "inline")
    return {
      row: cn(
        "col-span-full grid items-start",
        list.layout === "inline" ? "grid-cols-subgrid" : INLINE_COLUMNS,
        reflows && "@max-[20rem]/description-list:flex @max-[20rem]/description-list:flex-col",
        list.divided
          ? cn(DIVIDED_ROW, total && "border-t! border-foreground/15! pt-3.5!")
          : total && "border-t border-foreground/12 pt-3",
      ),
      label: cn(
        "max-w-60 min-w-24 text-sm leading-6.5 sm:min-w-30",
        reflows &&
          "@max-[20rem]/description-list:max-w-none @max-[20rem]/description-list:min-w-0 @max-[20rem]/description-list:leading-5",
        total ? "font-semibold text-foreground" : "text-subtle-foreground",
      ),
      value: cn(
        "flex min-h-6.5 flex-col justify-center text-item text-pretty *:first-line:leading-6.5 sm:text-base",
        list.align === "end" && "items-end text-right",
        total && "text-base font-semibold",
      ),
      content: "",
    };
  if (layout === "stacked") {
    const bentoCell = list.frame && list.layout === "stacked";
    return {
      row: cn(
        "flex flex-col gap-1",
        (wide || list.layout !== "stacked") && "col-span-full",
        list.divided && DIVIDED_ROW,
        // Concentric Soft Bento micro-tiles: outer tray rounded-2xl (26px) - p-2 (8px) = rounded-lg (18px).
        bentoCell && "rounded-lg surface-card px-4 py-3.5",
      ),
      label: "text-sm leading-5 text-subtle-foreground",
      value: "text-item font-medium whitespace-pre-line",
      content: "",
    };
  }
  return {
    row: cn("flex min-w-0 flex-col gap-2 rounded-2xl p-5", panelClassName),
    label: "truncate text-sm leading-5 text-subtle-foreground",
    value: "text-heading font-medium text-foreground",
    content: "truncate",
  };
}

function DescriptionItem({
  label,
  children,
  layout,
  wide = false,
  total = false,
  className,
  ...props
}: DescriptionItemProps) {
  const list = useContext(ListContext);
  if (children === null || children === undefined || children === false || children === "")
    return null;
  const itemLayout = layout ?? list.layout;
  const classes = itemClasses(itemLayout, list, wide, total);

  return (
    <div
      data-slot="description-item"
      data-layout={itemLayout}
      className={cn("min-w-0", classes.row, className)}
      {...props}
    >
      <dt className={classes.label}>{label}</dt>
      <dd
        className={cn(
          "min-w-0 text-sm font-medium break-words text-foreground tabular-nums",
          classes.value,
        )}
      >
        <div className={cn("min-w-0 *:align-top", classes.content)}>{children}</div>
      </dd>
    </div>
  );
}

export { DescriptionItem, DescriptionList };
