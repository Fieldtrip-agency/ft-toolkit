import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

type DataTableShellProps = ComponentProps<"div"> & {
  /** Draws a border and surface around the table, for a list that must read as one box, such as rows scrolling under a toolbar. By default rows float on the page. A Card drops the frame on its own, and so does an empty, no-results or error state. */
  frame?: boolean;
};

const framedClassName = cn(
  "rounded-xl border border-border bg-card has-data-[slot=data-table-status]:border-0 has-data-[slot=data-table-status]:bg-transparent",
  "in-data-[slot=card]:-mx-(--card-padding) in-data-[slot=card]:rounded-none in-data-[slot=card]:border-0 in-data-[slot=card]:bg-transparent",
);

// Bleeds by the rows' inset (the table's unframed `--table-inset`, --spacing(4)), so cell text lines up
// with the page column and the hover tint reaches into the gutter. The table drops its row spacing
// above the header and under the last row by `--table-bleed-y`: a margin on the shell would lose to
// the page rhythm's, and the gap to a toolbar must be the page's own.
const unframedClassName =
  "-mx-4 sm:-mx-5 in-data-[slot=card]:-mx-(--card-padding) [--table-bleed-y:--spacing(1.5)]";

// Inside a frame the rows stand off its edge; the table's first and last cells carry the inset.
// Without a frame the cell text lines up with the content around the table; inside a Card the shell
// bleeds to the card's edges. An empty, no-results or error state drops the frame and the white
// surface (an empty box reads as a broken panel) and grows into the room its page leaves, so the
// message centres on the page there; its children never shrink, so rows still scroll.
export function DataTableShell({ className, frame = false, ...props }: DataTableShellProps) {
  return (
    <div
      data-slot="data-table-shell"
      data-frame={frame || undefined}
      className={cn(
        "flex min-h-0 min-w-0 flex-col overflow-auto text-card-foreground *:shrink-0 has-data-[slot=data-table-status]:grow",
        frame ? framedClassName : unframedClassName,
        className,
      )}
      {...props}
    />
  );
}
