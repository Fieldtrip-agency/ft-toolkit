"use client";

import { XIcon } from "lucide-react";
import { Dialog as SheetPrimitive } from "radix-ui";
import { createContext, type ReactNode, useContext } from "react";
import { cn } from "../lib/utils";
import { overlayClassName, overlayPanelClassName } from "../internal/overlay-motion";
import { IconButton } from "./icon-button";

/** Swallow pointer-up + click that complete on the element under the removed overlay (Radix / modal ghost click). */
function swallowGhostPointerEvents(durationMs: number) {
  const until = performance.now() + durationMs;
  const swallow = (e: Event) => {
    if (performance.now() <= until) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  document.addEventListener("pointerup", swallow, true);
  document.addEventListener("click", swallow, true);
  window.setTimeout(() => {
    document.removeEventListener("pointerup", swallow, true);
    document.removeEventListener("click", swallow, true);
  }, durationMs);
}

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

function SheetTrigger({ ...props }: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose({ ...props }: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

/** Whether SheetContent asked for a close button, which SheetHeader then renders in its first row. */
const SheetCloseButtonContext = createContext(false);

function SheetPortal({ ...props }: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
}

// A side sheet floats inside the shell's inset, so it slides its width plus the inset: by its width
// alone it would rest on the screen's edge as a sliver while the exit eases out.
const sheetSideClassName = {
  right:
    "inset-y-(--shell-inset) right-(--shell-inset) w-[calc(100%-var(--shell-inset)*2)] rounded-3xl data-[state=open]:slide-in-from-right-[calc(100%+var(--shell-inset))] data-[state=closed]:slide-out-to-right-[calc(100%+var(--shell-inset))] sm:w-3/4",
  left: "inset-y-(--shell-inset) left-(--shell-inset) w-[calc(100%-var(--shell-inset)*2)] rounded-3xl data-[state=open]:slide-in-from-left-[calc(100%+var(--shell-inset))] data-[state=closed]:slide-out-to-left-[calc(100%+var(--shell-inset))] sm:w-3/4",
  bottom:
    "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-3xl data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom",
  top: "inset-x-0 top-0 max-h-[85dvh] rounded-b-3xl data-[state=open]:slide-in-from-top data-[state=closed]:slide-out-to-top",
} as const;

const sheetSizeClassName = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
} as const;

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        overlayClassName,
        "bg-foreground/16 backdrop-blur-[2px] duration-(--duration-slow) ease-out-expo data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-(--duration-base)",
        className,
      )}
      {...props}
    />
  );
}

function SheetContent({
  className,
  children,
  side = "right",
  size = "sm",
  showCloseButton = false,
  onOpenAutoFocus,
  onPointerDownOutside,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: keyof typeof sheetSideClassName;
  /** Width cap from the `sm` breakpoint, for `left` and `right` sheets. */
  size?: keyof typeof sheetSizeClassName;
  /** A close button in the SheetHeader, centred on its first row at the header's padding. */
  showCloseButton?: boolean;
}) {
  const isVertical = side === "left" || side === "right";
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        data-side={side}
        data-size={size}
        className={cn(
          overlayPanelClassName,
          "group/sheet fixed z-50 flex flex-col overflow-hidden text-sm outline-none",
          "duration-(--duration-slow) ease-out-expo data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-(--duration-base)",
          sheetSideClassName[side],
          isVertical && sheetSizeClassName[size],
          className,
        )}
        onOpenAutoFocus={(event) => {
          onOpenAutoFocus?.(event);
          if (event.defaultPrevented) return;
          // A sheet is read before it is acted on: Radix would focus the close button and ring it.
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}
        onPointerDownOutside={(event) => {
          onPointerDownOutside?.(event);
          if (!event.defaultPrevented) swallowGhostPointerEvents(100);
        }}
        {...props}
      >
        <SheetCloseButtonContext.Provider value={showCloseButton}>
          {side === "bottom" ? (
            <div
              data-slot="sheet-handle"
              aria-hidden
              className="flex shrink-0 justify-center pt-3 pb-1"
            >
              <span className="h-1 w-10 rounded-full bg-foreground/20" />
            </div>
          ) : null}
          {children}
        </SheetCloseButtonContext.Provider>
      </SheetPrimitive.Content>
    </SheetPortal>
  );
}

/** The pinned top of a sheet, with the body's 32px padding. With
 * `showCloseButton` it is a two-column grid: the content in the first column, the close button
 * centred on the first row (a title line, or an avatar row) and inset by the padding. */
function SheetHeader({ className, children, ...props }: React.ComponentProps<"div">) {
  const showCloseButton = useContext(SheetCloseButtonContext);
  return (
    <div
      data-slot="sheet-header"
      className={cn(
        "flex shrink-0 flex-col gap-1.5 px-5 pt-5 pb-3.5 group-data-[side=bottom]/sheet:pt-2 sm:px-7 sm:pt-7 sm:pb-4",
        showCloseButton &&
          "grid grid-cols-[minmax(0,1fr)_auto] gap-x-(--gap-md) *:col-start-1",
        className,
      )}
      {...props}
    >
      {children}
      {showCloseButton ? (
        // The -my-1.25 lets the 36px button centre on the 26px title line without making the row taller.
        <SheetPrimitive.Close asChild>
          <IconButton
            data-slot="sheet-close"
            label="Close"
            variant="secondary"
            size="icon-sm"
            className="col-start-2! row-start-1 -my-1.25 self-center"
          >
            <XIcon />
          </IconButton>
        </SheetPrimitive.Close>
      ) : null}
    </div>
  );
}

/** The scrolling middle of a sheet, between a header and a footer that stay put. */
function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-body"
      className={cn(
        "scroll-area flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-5 pt-2 pb-6 *:shrink-0 sm:gap-7 sm:px-7 sm:pt-2 sm:pb-7",
        className,
      )}
      {...props}
    />
  );
}

type SheetSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  title: ReactNode;
  /** At the end of the heading row in muted text: when the facts hold, or how many there are. */
  aside?: ReactNode;
};

/** One titled part of a sheet's body: a crisp heading row close to its content, with SheetBody
 * keeping generous room between sections. */
function SheetSection({ title, aside, className, children, ...props }: SheetSectionProps) {
  return (
    <section
      data-slot="sheet-section"
      className={cn("flex min-w-0 flex-col gap-2.5", className)}
      {...props}
    >
      <div className="flex min-h-5 items-baseline justify-between gap-(--gap-md)">
        <h3 className="min-w-0 truncate text-item font-semibold tracking-[-0.01em] text-foreground">
          {title}
        </h3>
        {aside ? <span className="shrink-0 text-sm text-subtle-foreground">{aside}</span> : null}
      </div>
      {children}
    </section>
  );
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "sticky bottom-0 mt-auto flex shrink-0 flex-col-reverse gap-2 bg-popover px-5 py-4 shadow-[0_-1px_0_0_rgb(25_25_16/0.06)] group-data-[side=bottom]/sheet:pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-7 sm:py-5",
        className,
      )}
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-title-sm text-foreground", className)}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetBody,
  SheetSection,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
