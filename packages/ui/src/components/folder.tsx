import { Slot } from "radix-ui";
import { Children, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/utils";

/** A folder in a grid: its cover, then a title and one meta line under it. */
function Folder({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="folder"
      className={cn(
        "group/folder relative flex min-w-0 flex-col",
        className,
      )}
      {...props}
    />
  );
}

// The flap covers the lower half of the sheet, so the thumbnails stand side by side in one row,
// each showing its top above the flap; a second row would hide behind it.
const MOSAIC = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
} as const;

type FolderCoverProps = Omit<ComponentProps<"div">, "children"> & {
  /** Up to four thumbnails (an `img`, a video poster) shown on the paper inside the folder. More are ignored. */
  children?: ReactNode;
  /** How many files are left over beyond the thumbnails shown, as a "+N" on the last one. */
  more?: number;
};

/** The folder itself: a back panel with its tab, the thumbnails on a sheet inside, and a front flap
 * that covers their lower half. With no thumbnails it is an empty folder. Hovering the folder opens
 * the flap a little. */
function FolderCover({ children, more = 0, className, ...props }: FolderCoverProps) {
  const tiles = Children.toArray(children).slice(0, 4);
  const count = tiles.length as 0 | 1 | 2 | 3 | 4;
  return (
    <div
      data-slot="folder-cover"
      className={cn(
        "relative mb-(--gap-sm) aspect-[4/3] w-full rounded-xl group-has-[[data-slot=folder-link]:focus-visible]/folder:focus-ring",
        className,
      )}
      {...props}
    >
      <div aria-hidden className="absolute top-0 left-0 h-[8%] w-[38%] rounded-t-lg bg-foreground/8" />
      <div aria-hidden className="absolute inset-x-0 top-[8%] bottom-0 rounded-xl rounded-tl-none bg-foreground/8" />
      {count > 0 ? (
        <div
          className={cn(
            "absolute inset-x-[7%] top-[16%] bottom-[10%] grid gap-0.5 overflow-hidden rounded-md bg-card shadow-subtle",
            "transition-transform duration-(--duration-slow) ease-out-expo motion-safe:group-hover/folder:-translate-y-[4%]",
            MOSAIC[count as keyof typeof MOSAIC],
          )}
        >
          {tiles.map((tile, index) => (
            <div
              // Thumbnails have no stable identity of their own; their order is the identity.
              // biome-ignore lint/suspicious/noArrayIndexKey: positional tiles
              key={index}
              className="relative min-h-0 min-w-0 overflow-hidden bg-muted [&>img]:size-full [&>img]:object-cover [&>video]:size-full [&>video]:object-cover"
            >
              {tile}
              {more > 0 && index === count - 1 ? (
                <span className="absolute inset-0 flex items-start justify-center bg-foreground/55 pt-[12%] text-sm font-medium text-background tabular-nums">
                  +{more}
                </span>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
      <div
        aria-hidden
        className={cn(
          "absolute inset-x-0 bottom-0 rounded-xl border border-border/70 bg-card shadow-hairline",
          count > 0 ? "h-[46%]" : "h-[78%]",
          "origin-bottom transition-transform duration-(--duration-slow) ease-out-expo motion-safe:group-hover/folder:[transform:perspective(600px)_rotateX(-10deg)]",
        )}
      />
    </div>
  );
}

/** The folder's name. A FolderLink inside makes the whole folder open it. */
function FolderTitle({ className, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      data-slot="folder-title"
      className={cn("min-w-0 truncate text-sm font-medium", className)}
      {...props}
    />
  );
}

type FolderLinkProps = ComponentProps<"a"> & {
  /** Renders the child element, such as the router's Link, instead of an anchor. */
  asChild?: boolean;
};

/** A link that covers the whole folder, cover included; menus in FolderAction stay clickable. */
function FolderLink({ asChild = false, className, ...props }: FolderLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="folder-link"
      className={cn("outline-none after:absolute after:inset-0 after:rounded-xl", className)}
      {...props}
    />
  );
}

/** One line under the title: what is inside and when it last changed ("3 files · Nov 18"). */
function FolderMeta({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="folder-meta"
      className={cn("mt-0.5 min-w-0 truncate text-xs text-muted-foreground tabular-nums", className)}
      {...props}
    />
  );
}

/** A `dots` menu on the cover's top-right corner, above the link. Shows on hover or focus where a
 * pointer can hover, always on touch, and stays while its menu is open. */
function FolderAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="folder-action"
      className={cn(
        "absolute top-[12%] right-2 z-10 transition-opacity duration-(--duration-fast)",
        "pointer-fine:opacity-0 pointer-fine:group-hover/folder:opacity-100 pointer-fine:group-focus-within/folder:opacity-100 pointer-fine:has-[[data-state=open]]:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

export { Folder, FolderAction, FolderCover, FolderLink, FolderMeta, FolderTitle };
