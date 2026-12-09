"use client";

import * as React from "react";

import { cn } from "../lib/utils";

type TableStickySide = "start" | "end";
type TableHideBelow = "sm" | "md";

const HIDE_BELOW: Record<TableHideBelow, string> = {
  sm: "max-sm:hidden",
  md: "max-md:hidden",
};

function findScrollContainer(element: HTMLElement) {
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    const { overflowX } = getComputedStyle(node);
    if (overflowX === "auto" || overflowX === "scroll") return node;
  }
  return null;
}

// Marks the table with the edges that have content scrolled out of view, so frozen columns, the
// frame's scrolling edges and a sticky header show their shadow only while something is hidden there. Inside a
// DataTableShell the shell is the scroll container, so it is looked up rather than assumed.
// It also publishes the visible window, so a row's focus ring spans what is on screen rather than
// the full scroll width, where its ends would sit off screen and cut across the frame's corners.
// The ring hangs off the row's last cell, so the window is measured back from the table's end.
function useScrollEdges(
  containerRef: React.RefObject<HTMLDivElement | null>,
  tableRef: React.RefObject<HTMLTableElement | null>,
) {
  React.useEffect(() => {
    const container = containerRef.current;
    const table = tableRef.current;
    const scrollContainer = container ? findScrollContainer(container) : null;
    if (!table || !scrollContainer) return;

    const update = () => {
      const scrollLeft = Math.abs(scrollContainer.scrollLeft);
      const maxScrollLeft = scrollContainer.scrollWidth - scrollContainer.clientWidth;
      table.toggleAttribute("data-overflow-start", scrollLeft > 0);
      table.toggleAttribute("data-overflow-end", scrollLeft < maxScrollLeft - 1);
      table.toggleAttribute("data-overflow-top", scrollContainer.scrollTop > 0);
      table.style.setProperty("--table-hidden-start", `${scrollLeft}px`);
      const hiddenEnd = table.offsetWidth - scrollLeft - scrollContainer.clientWidth;
      table.style.setProperty("--table-hidden-end", `${Math.max(0, hiddenEnd)}px`);
      table.style.setProperty("--table-visible-width", `${scrollContainer.clientWidth}px`);
    };

    update();
    scrollContainer.addEventListener("scroll", update, { passive: true });
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(scrollContainer);
    resizeObserver.observe(table);
    return () => {
      scrollContainer.removeEventListener("scroll", update);
      resizeObserver.disconnect();
    };
  }, [containerRef, tableRef]);
}

type TableProps = React.ComponentProps<"table"> & {
  /** Keeps the header row visible while rows scroll; needs a height-constrained scroll container. */
  stickyHeader?: boolean;
  containerClassName?: string;
};

function Table({
  className,
  stickyHeader = false,
  containerClassName,
  ref,
  ...props
}: TableProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const tableRef = React.useRef<HTMLTableElement>(null);
  useScrollEdges(containerRef, tableRef);

  const setTableRef = React.useCallback(
    (node: HTMLTableElement | null) => {
      tableRef.current = node;
      if (typeof ref === "function") return ref(node);
      if (ref) ref.current = node;
    },
    [ref],
  );

  return (
    <div
      ref={containerRef}
      data-slot="table-container"
      className={cn(
        "relative w-full min-h-0 overflow-x-auto in-data-[slot=data-table-shell]:overflow-visible my-[calc(var(--table-bleed-y,0px)*-1)]",
        containerClassName,
      )}
    >
      <table
        ref={setTableRef}
        data-slot="table"
        data-sticky-header={stickyHeader || undefined}
        className={cn(
          "group/table w-full border-separate border-spacing-x-0 border-spacing-y-1.5 text-table",
          // Inside a frame or card the rows stand off its edge by a gutter, so a rounded row never
          // touches the frame. The gutter is a border in the surface colour, not padding: a frozen
          // column must reach the scroll container's edge, or scrolled cells would show past it.
          "[--table-gutter:0px] in-data-frame:[--table-gutter:--spacing(1.5)] in-data-[slot=card]:[--table-gutter:--spacing(1.5)]",
          // The first and last cells pad by the inset, so cell text lines up with the content around
          // the table: the page column, the frame's or the card's padding.
          "[--table-inset:--spacing(4)] in-data-frame:[--table-inset:calc(var(--item-padding-x)-var(--table-gutter))] in-data-[slot=card]:[--table-inset:calc(var(--card-padding)-var(--table-gutter))]",
          "[--table-actions-width:calc(--spacing(10)+var(--table-inset)+var(--table-gutter))]",
          "[--table-row-radius:calc(var(--radius-lg)+var(--table-gutter))] [--table-ring-radius:calc(var(--radius-lg)-2px)]",
          "[--table-surface:var(--surface)]",
          // Mixed into the surface rather than translucent tints: frozen cells and a sticky header
          // must stay opaque, or the cells scrolled under them would show through.
          "[--table-group:color-mix(in_oklab,var(--color-muted)_60%,var(--table-surface))]",
          "[--table-row-hover:var(--hover)] [--table-row-selected:var(--hover)]",
          // A hovered or selected row is the surface its cutouts match; a control in a cell rests on
          // the context's chip, so it never matches the row's hover fill.
          "[&_tbody_tr:not([data-state=selected],[data-placeholder]):is(:hover,:focus-within)]:[--surface:var(--table-row-hover)]",
          "[&_tbody_tr[data-state=selected]]:[--surface:var(--table-row-selected)]",
          "[&_td]:[--control:var(--chip)]",
          // Frozen columns need every column at its natural width: a full-width table that
          // overflows squeezes fixed-width columns and opens a gap the scrolled cells show through.
          "has-data-sticky:w-max has-data-sticky:min-w-full",
          // Rows float 6px apart with no rules between them: spacing and the hover tint carry the line.
          // The tint is on the cells, never the <tr>: a table row cannot round, so its square corners would show.
          "[&_tbody_tr>td]:transition-[background-color,color] [&_tbody_tr>td]:duration-(--duration-fast) [&_tbody_tr>td]:ease-out-expo",
          "[&_tbody_tr:not([data-state=selected],[data-placeholder]):is(:hover,:focus-within)>td]:bg-(--table-row-hover)",
          "[&_tbody_tr[data-state=selected]>td]:bg-(--table-row-selected)",
          className,
        )}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:cursor-default", className)}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={className} {...props} />;
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      data-row
      className={cn("group outline-none", className)}
      {...props}
    />
  );
}

type TableCellOptions = {
  /** Right-aligns the column and sets tabular figures, for money and amounts; counts stay left like text. Use it on header and cells alike. */
  numeric?: boolean;
  /** Freezes the column at the start or end edge while the table scrolls sideways. */
  sticky?: TableStickySide;
  /** Drops the column on screens narrower than the breakpoint, for detail a phone can live without; use it on header and cells alike. */
  hideBelow?: TableHideBelow;
};

// The first and last cells pad by `--table-inset`, so the row tint reaches past the content to the
// table's edge while header labels and cell text line up with each other.
const edgeInsetClassName = "first:ps-(--table-inset) last:pe-(--table-inset)";

// A row's ends round off inside the gutter: the radius grows by the gutter's width so the padding box,
// where the tint is painted, keeps the row radius. Round at rest too: whatever shows past a frozen
// cell's corner is the same row, in the same tint.
const rowEndsClassName = cn(
  "border-(--table-surface) bg-clip-padding",
  "first:border-s-(length:--table-gutter) last:border-e-(length:--table-gutter)",
  "first:rounded-s-(--table-row-radius) last:rounded-e-(--table-row-radius)",
);

// The edge shadow takes the pseudo-element on the inner side: `after` for a start column, `before`
// for an end column. `relative` anchors it on cells that are not frozen. It reaches half the row
// spacing past the cell, so it runs unbroken down the gaps between floating rows.
const stickyCellClassName = cn(
  "relative data-sticky:sticky data-sticky:z-1 data-sticky:bg-(--table-surface)",
  "data-[sticky=start]:start-(--table-sticky-offset,0px) data-[sticky=end]:end-(--table-sticky-offset,0px)",
  "data-[sticky=start]:after:pointer-events-none data-[sticky=start]:after:absolute data-[sticky=start]:after:-inset-y-0.75 data-[sticky=start]:after:-end-4 data-[sticky=start]:after:w-4 data-[sticky=start]:after:bg-linear-to-r data-[sticky=start]:after:from-foreground/5 data-[sticky=start]:after:to-transparent data-[sticky=start]:after:opacity-0 data-[sticky=start]:after:transition-opacity data-[sticky=start]:after:duration-(--duration-base) data-[sticky=start]:after:ease-out-expo",
  "data-[sticky=end]:before:pointer-events-none data-[sticky=end]:before:absolute data-[sticky=end]:before:-inset-y-0.75 data-[sticky=end]:before:-start-4 data-[sticky=end]:before:w-4 data-[sticky=end]:before:bg-linear-to-l data-[sticky=end]:before:from-foreground/5 data-[sticky=end]:before:to-transparent data-[sticky=end]:before:opacity-0 data-[sticky=end]:before:transition-opacity data-[sticky=end]:before:duration-(--duration-base) data-[sticky=end]:before:ease-out-expo",
  "group-data-overflow-start/table:data-[sticky=start]:after:opacity-100 group-data-overflow-end/table:data-[sticky=end]:before:opacity-100",
  "data-[sticky=start]:[&:has(+[data-sticky=start])]:after:hidden [[data-sticky=end]+&]:before:hidden",
);

// A table scrolled sideways shades the frame's edge while more columns sit past it, with the frozen
// column's gradient, so a cell cut at the edge reads as "more this way". The scroll container is the
// shell, not the table, so each row's first and last cells draw it at the visible edge
// (`--table-hidden-start|end`); a frozen cell already covers its edge and has its own shadow.
const scrollEdgeClassName = cn(
  "first:not-data-sticky:after:pointer-events-none first:not-data-sticky:after:absolute first:not-data-sticky:after:-inset-y-0.75 first:not-data-sticky:after:z-1 first:not-data-sticky:after:start-(--table-hidden-start,0px) first:not-data-sticky:after:w-6 first:not-data-sticky:after:bg-linear-to-r first:not-data-sticky:after:from-foreground/5 first:not-data-sticky:after:to-transparent first:not-data-sticky:after:opacity-0 first:not-data-sticky:after:transition-opacity first:not-data-sticky:after:duration-(--duration-base) first:not-data-sticky:after:ease-out-expo",
  "last:not-data-sticky:before:pointer-events-none last:not-data-sticky:before:absolute last:not-data-sticky:before:-inset-y-0.75 last:not-data-sticky:before:z-1 last:not-data-sticky:before:end-(--table-hidden-end,0px) last:not-data-sticky:before:w-6 last:not-data-sticky:before:bg-linear-to-l last:not-data-sticky:before:from-foreground/5 last:not-data-sticky:before:to-transparent last:not-data-sticky:before:opacity-0 last:not-data-sticky:before:transition-opacity last:not-data-sticky:before:duration-(--duration-base) last:not-data-sticky:before:ease-out-expo",
  "group-data-overflow-start/table:first:not-data-sticky:after:opacity-100 group-data-overflow-end/table:last:not-data-sticky:before:opacity-100",
);

// A frozen column that holds only hover-revealed row actions would otherwise cover the scrolled
// cells with an empty band on every resting row; it takes a surface only while its actions show.
// A selected row counts as resting: its band would hide the figure scrolled under it.
// Only while the table scrolls sideways: with nothing under the cell, a see-through one would cut
// the selected row's tint square before its rounded end.
// Touch screens always show the actions, so there the band stays. While the cell is see-through its
// edge shadow moves to the frame's edge, where the scrolled cells are cut.
const idleActionsCellClassName = cn(
  "pointer-fine:group-[:is([data-overflow-start],[data-overflow-end])]/table:[tr:not(:hover,:focus-within)>&[data-sticky]:has(>[data-variant=dots],>[data-slot=table-row-actions]):not(:has([data-state=open]))]:bg-transparent",
  "pointer-fine:[tr:not(:hover,:focus-within)>&[data-sticky=end]:has(>[data-variant=dots],>[data-slot=table-row-actions]):not(:has([data-state=open]))]:before:start-auto",
  "pointer-fine:[tr:not(:hover,:focus-within)>&[data-sticky=end]:has(>[data-variant=dots],>[data-slot=table-row-actions]):not(:has([data-state=open]))]:before:end-0",
  "pointer-fine:[tr:not(:hover,:focus-within)>&[data-sticky=end]:has(>[data-variant=dots],>[data-slot=table-row-actions]):not(:has([data-state=open]))]:before:w-6",
  "pointer-fine:[tr:not(:hover,:focus-within)>&[data-sticky]:has(>[data-variant=dots],>[data-slot=table-row-actions]):not(:has([data-state=open]))]:after:opacity-0",
);

// A focused row's ring is drawn from its last cell: a pseudo-element on the <tr> joins a fixed-layout
// table as an extra column, and the last cell, frozen or not, paints above the row's other cells.
// It stands 2px inside the visible part of the row with rounded corners, so on the last row it
// follows the frame's curve instead of cutting across it.
const rowFocusRingClassName = cn(
  "last:after:pointer-events-none last:after:absolute last:after:inset-y-0.5 last:after:z-1 last:after:rounded-(--table-ring-radius)",
  "last:after:end-[calc(var(--table-hidden-end,0px)+--spacing(0.5))] data-[sticky=end]:last:after:end-0.5 last:after:w-[calc(var(--table-visible-width,0px)-var(--table-gutter)*2-(--spacing(1)))]",
  "[tr:focus-visible>&]:last:after:focus-ring-inset",
);

// An actions column is one dots button wide plus the cell padding, set on the header too so the
// column keeps its width while rows load or none match. The dots icon, not its 28px hit area, lands on
// the end inset, so the row ends as far from its edge as its first column starts. A frozen end column
// is the exception: scrolled sideways it shows as its own band, so the button centres in it.
const actionsCellClassName = cn(
  "[&:has(>[data-slot=table-row-actions],>[data-variant=dots])]:w-(--table-actions-width) [&:has(>[data-variant=dots])]:text-end",
  "not-data-sticky:[&>[data-variant=dots]]:-me-1.75 not-data-sticky:[&>[data-slot=table-row-actions]]:-me-1.75",
  "[&[data-sticky=end]:has(>[data-slot=table-row-actions],>[data-variant=dots])]:px-[calc((--spacing(2)+var(--table-inset))/2)]",
);

// The header of an actions column carries only a screen-reader label. Where its idle cells are
// see-through it is too while columns sit past the edge (the scrolled header labels show under it),
// so the header is cut at the frame's edge like the rows, under the same edge shadow.
const labelOnlyHeadClassName = cn(
  "[&:is(:empty,:has(>.sr-only:only-child))]:w-(--table-actions-width)",
  "pointer-fine:group-data-overflow-end/table:[&[data-sticky=end]:is(:empty,:has(>.sr-only:only-child))]:bg-transparent",
  "pointer-fine:[&[data-sticky=end]:is(:empty,:has(>.sr-only:only-child))]:before:start-auto pointer-fine:[&[data-sticky=end]:is(:empty,:has(>.sr-only:only-child))]:before:end-0 pointer-fine:[&[data-sticky=end]:is(:empty,:has(>.sr-only:only-child))]:before:w-6",
  "[&[data-sticky=start]:is(:empty,:has(>.sr-only:only-child))]:after:opacity-0",
);

// Quiet labels with no strip and no rule. The first and last take the rows' gutter, so labels stay
// over their columns inside a frame. A sticky header spreads its surface over the row spacing above
// and below it, or rows scrolling under it would show through those gaps.
const headLabelClassName = cn(
  "border-(--table-surface) first:border-s-(length:--table-gutter) last:border-e-(length:--table-gutter)",
  "group-data-sticky-header/table:bg-(--table-surface) group-data-sticky-header/table:shadow-[0_0_0_--spacing(1.5)_var(--table-surface)]",
);

function TableHead({
  className,
  numeric = false,
  sticky,
  hideBelow,
  ...props
}: React.ComponentProps<"th"> & TableCellOptions) {
  return (
    <th
      data-slot="table-head"
      data-numeric={numeric || undefined}
      data-sticky={sticky}
      className={cn(
        "h-9.5 px-2 py-0 text-left align-middle text-sm font-medium whitespace-nowrap text-subtle-foreground [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5",
        edgeInsetClassName,
        stickyCellClassName,
        scrollEdgeClassName,
        headLabelClassName,
        labelOnlyHeadClassName,
        "group-data-sticky-header/table:sticky group-data-sticky-header/table:top-0 group-data-sticky-header/table:z-2 group-data-sticky-header/table:data-sticky:z-3",
        numeric && "text-right tabular-nums",
        hideBelow && HIDE_BELOW[hideBelow],
        className,
      )}
      {...props}
    />
  );
}

// A max-width of 0 takes the cell's text out of its column's minimum width, so the full width hands
// the column whatever the other columns leave and the text truncates there, never widening the table.
const truncateCellClassName = "w-full max-w-0 min-w-48";

function TableCell({
  className,
  numeric = false,
  sticky,
  hideBelow,
  truncate = false,
  children,
  ...props
}: React.ComponentProps<"td"> &
  TableCellOptions & {
    /** Gives the column the table's spare width and cuts long text with an ellipsis instead of widening the table; it never narrows below 192px. For one long text column, such as a campaign name. */
    truncate?: boolean;
  }) {
  return (
    <td
      data-slot="table-cell"
      data-numeric={numeric || undefined}
      data-sticky={sticky}
      data-truncate={truncate || undefined}
      className={cn(
        "h-14 p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5",
        edgeInsetClassName,
        rowEndsClassName,
        stickyCellClassName,
        scrollEdgeClassName,
        idleActionsCellClassName,
        actionsCellClassName,
        rowFocusRingClassName,
        numeric && "text-right tabular-nums",
        hideBelow && HIDE_BELOW[hideBelow],
        truncate && truncateCellClassName,
        className,
      )}
      {...props}
    >
      {truncate ? <span className="block truncate">{children}</span> : children}
    </td>
  );
}

/** Totals under the rows; its cells take the same `numeric` alignment as the body. */
function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("font-medium [&_td]:border-t [&_td]:border-t-border", className)}
      {...props}
    />
  );
}

/** Names the table for screen readers; add `sr-only` when a heading above already says it. */
function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-3 caption-bottom text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

type TableGroupRowProps = React.ComponentProps<"tr"> & {
  /** The number of columns, so the band spans the full row. */
  colSpan: number;
  /** How many rows the group holds, in subtle text after the title. */
  count?: React.ReactNode;
};

// The title is sticky so it stays over a frozen first column while the rows scroll sideways.
/** A titled band over a group of rows under the one header, such as a department of a queue. Start each group's `TableBody` with it. */
function TableGroupRow({ colSpan, count, className, children, ...props }: TableGroupRowProps) {
  return (
    <tr data-slot="table-group-row" className={className} {...props}>
      <th
        scope="rowgroup"
        colSpan={colSpan}
        className={cn(
          "relative h-10 border-x-(length:--table-gutter) border-(--table-surface) bg-(--table-group) bg-clip-padding rounded-(--table-row-radius) px-(--table-inset) py-0 text-left align-middle text-sm font-medium whitespace-nowrap text-foreground",
          scrollEdgeClassName,
        )}
      >
        <span className="sticky start-(--table-inset) inline-flex items-center gap-2">
          {children}
          {count != null ? (
            <span className="font-normal text-subtle-foreground tabular-nums">{count}</span>
          ) : null}
        </span>
      </th>
    </tr>
  );
}

// Hidden only for fine pointers: touch screens have no hover to reveal them. An open menu keeps
// them visible while the pointer is over the menu instead of the row. The `dots` Button hides
// itself in any row on hover alone, so inside this wrapper its visibility is handed to the wrapper.
function TableRowActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="table-row-actions"
      className={cn(
        "flex items-center justify-end gap-0.5 transition-opacity duration-(--duration-fast) ease-out-expo [&_[data-variant=dots]]:opacity-100",
        "pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-within:opacity-100 pointer-fine:has-data-[state=open]:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableCaption,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableGroupRow,
  TableRowActions,
};
export type { TableHideBelow, TableStickySide };
