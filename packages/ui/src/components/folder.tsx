import { FolderIcon } from "lucide-react";
import { Slot } from "radix-ui";
import { Children, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/utils";

/** A folder in a grid. With a FolderPreview it is a media card (Figma, Dropbox); with only a
 * FolderHeader it is a compact tile (Google Drive), for folders whose contents are not pictures. */
function Folder({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="folder"
      className={cn(
        "group/folder relative flex min-w-0 flex-col gap-(--gap-sm) rounded-xl border border-border bg-card p-(--gap-sm)",
        "transition-[border-color,box-shadow] duration-(--duration-fast) ease-out-expo hover:border-input",
        "has-[[data-slot=folder-link]:focus-visible]:focus-ring",
        className,
      )}
      {...props}
    />
  );
}

// 1 fills the frame, 2 split it, 3 put one tall beside two, 4 make a grid.
const MOSAIC = {
  1: "grid-cols-1 grid-rows-1",
  2: "grid-cols-2 grid-rows-1",
  3: "grid-cols-2 grid-rows-2 [&>*:first-child]:row-span-2",
  4: "grid-cols-2 grid-rows-2",
} as const;

type FolderPreviewProps = Omit<ComponentProps<"div">, "children"> & {
  /** Up to four thumbnails (an `img`, a video poster); more are ignored. None shows an empty folder. */
  children?: ReactNode;
  /** Files left over beyond the thumbnails shown, as "+N" on the last one. */
  more?: number;
};

/** The pictures inside a media folder, whole and uncovered, in a 16:10 frame. */
function FolderPreview({ children, more = 0, className, ...props }: FolderPreviewProps) {
  const tiles = Children.toArray(children).slice(0, 4);
  const count = tiles.length;
  return (
    <div
      data-slot="folder-preview"
      className={cn(
        "grid aspect-[16/10] w-full gap-0.5 overflow-hidden rounded-lg bg-muted",
        count > 0 ? MOSAIC[count as keyof typeof MOSAIC] : "place-items-center",
        className,
      )}
      {...props}
    >
      {count === 0 ? (
        <FolderIcon aria-hidden className="size-6 text-muted-foreground/60" />
      ) : (
        tiles.map((tile, index) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: thumbnails are positional
            key={index}
            className="relative min-h-0 min-w-0 overflow-hidden [&>img]:size-full [&>img]:object-cover [&>video]:size-full [&>video]:object-cover"
          >
            {tile}
            {more > 0 && index === count - 1 ? (
              <span className="absolute inset-0 flex items-center justify-center bg-foreground/55 text-sm font-medium text-background tabular-nums">
                +{more}
              </span>
            ) : null}
          </div>
        ))
      )}
    </div>
  );
}

type FolderHeaderProps = ComponentProps<"div"> & {
  /** Replaces the folder icon, such as a campaign's own icon. */
  icon?: ReactNode;
};

/** The folder icon beside its title and meta line. */
function FolderHeader({ icon, className, children, ...props }: FolderHeaderProps) {
  return (
    <div
      data-slot="folder-header"
      className={cn("flex min-w-0 items-center gap-(--gap-sm) px-1 py-0.5", className)}
      {...props}
    >
      <span aria-hidden className="flex shrink-0 text-muted-foreground [&>svg]:size-5">
        {icon ?? <FolderIcon className="fill-current/15" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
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

/** A link that covers the whole folder; a FolderAction menu stays clickable above it. */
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
      className={cn("min-w-0 truncate text-xs text-muted-foreground tabular-nums", className)}
      {...props}
    />
  );
}

/** A `dots` menu on the folder's bottom-right corner, above the link. Shows on hover or focus where
 * a pointer can hover, always on touch, and stays while its menu is open. */
function FolderAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="folder-action"
      className={cn(
        "absolute right-(--gap-sm) bottom-(--gap-sm) z-10 transition-opacity duration-(--duration-fast)",
        "pointer-fine:opacity-0 pointer-fine:group-hover/folder:opacity-100 pointer-fine:group-focus-within/folder:opacity-100 pointer-fine:has-[[data-state=open]]:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

export {
  Folder,
  FolderAction,
  FolderHeader,
  FolderLink,
  FolderMeta,
  FolderPreview,
  FolderTitle,
};
