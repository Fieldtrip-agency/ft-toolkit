"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { type ComponentProps, type ReactNode, useId, useRef, useState } from "react";
import { HeightReveal } from "../internal/height-reveal";
import { cn } from "../lib/utils";
import { ActivityLog } from "./activity-log";
import { IconButton } from "./icon-button";
import { Progress } from "./progress";

type CheckResultGroupProps = Omit<ComponentProps<"section">, "title"> & {
  /** Group label ("Needs revision", "Analysing", "Passed"). */
  title: ReactNode;
  /** Number of items in this group, shown quietly beside the title. */
  count?: number;
  /** Allows folding low-priority groups such as Passed in large 25+ asset sessions. */
  collapsible?: boolean;
  /** Initial open state when collapsible. */
  defaultOpen?: boolean;
  /** Optional trailing header control. */
  action?: ReactNode;
};

/** Warm cream container grouping related asset rows (like Vercel build groups), turning each
 * nested CheckResultRow into a crisp, breathable white card with concentric corners. */
function CheckResultGroup({
  title,
  count,
  collapsible = false,
  defaultOpen = true,
  action,
  className,
  children,
  ...props
}: CheckResultGroupProps) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  const isOpen = collapsible ? open : true;

  const heading = (
    <span className="flex min-w-0 items-baseline gap-2.5">
      <h2 className="text-base font-medium text-foreground">{title}</h2>
      {count !== undefined ? (
        <span className="text-sm tabular-nums text-muted-foreground">{count}</span>
      ) : null}
    </span>
  );

  return (
    <section
      data-slot="check-result-group"
      data-state={isOpen ? "open" : "closed"}
      className={cn("surface-muted flex flex-col gap-2 rounded-3xl p-2.5", className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-3 px-3 pt-1.5 pb-1">
        {collapsible ? (
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={isOpen ? contentId : undefined}
            onClick={() => setOpen((current) => !current)}
            className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-lg text-left outline-none focus-visible:focus-ring"
          >
            {heading}
            <ChevronDown
              aria-hidden
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-base) ease-out-expo",
                isOpen && "rotate-180",
              )}
            />
          </button>
        ) : (
          heading
        )}
        {action}
      </div>

      <HeightReveal open={isOpen} id={contentId}>
        <div className="flex flex-col gap-2">{children}</div>
      </HeightReveal>
    </section>
  );
}

type CheckResultRowProps = Omit<ComponentProps<"div">, "title"> & {
  /** Leading thumbnail or icon frame. */
  media?: ReactNode;
  /** Asset or item name (e.g. FileName). */
  title: ReactNode;
  /** Quiet one-line context (e.g. "English (US) · 4 min ago"). */
  description?: ReactNode;
  /** Crisp status pill ("4 issues", "Pass", "0:48", "Error"). */
  badge?: ReactNode;
  /** Optional action control kept clickable above the row click target (e.g. Retry or menu). */
  action?: ReactNode;
  /** Called when the user clicks the row to open full details. */
  onOpen?: () => void;
  /** Optional inline content rendered beneath the row header (such as a live ActivityLog while running). */
  children?: ReactNode;
};

/** One breathable white row inside a CheckResultGroup: scannable at a glance for 25+ asset
 * sessions, opening the full-screen CheckResultDialog on click. */
function CheckResultRow({
  media,
  title,
  description,
  badge,
  action,
  onOpen,
  children,
  className,
  ...props
}: CheckResultRowProps) {
  return (
    <div
      data-slot="check-result-row"
      className={cn(
        "group/result-row surface-card relative isolate flex flex-col rounded-lg transition-[box-shadow] duration-(--duration-fast) ease-out-expo",
        onOpen && "hover:control-edge",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
        {media ? <div className="flex shrink-0">{media}</div> : null}

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {onOpen ? (
            <button
              type="button"
              onClick={onOpen}
              className="min-w-0 max-w-full text-left outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:focus-ring-inset"
            >
              <span className="block min-w-0 text-base font-medium text-foreground">{title}</span>
            </button>
          ) : (
            <div className="min-w-0 text-base font-medium text-foreground">{title}</div>
          )}
          {description ? (
            <div className="min-w-0 truncate text-sm text-muted-foreground">{description}</div>
          ) : null}
        </div>

        <div className="relative z-10 flex shrink-0 items-center gap-2.5">
          {badge}
          {action}
          {onOpen ? (
            <span
              aria-hidden
              data-slot="result-row-arrow"
              className={cn(
                "inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-control text-foreground",
                "transition-[color,background-color] duration-(--duration-fast) ease-out-expo",
                "group-hover/result-row:bg-primary group-hover/result-row:text-primary-foreground",
              )}
            >
              <ArrowUpRight className="size-4" />
            </span>
          ) : null}
        </div>
      </div>

      {children ? <div>{children}</div> : null}
    </div>
  );
}

type CheckResultActivityProps = ComponentProps<"div"> & {
  /** Progress bar fill from 0 to 100. */
  percent: number;
  /** Accessible progress description ("3 of 6 checks done"). */
  progressLabel: string;
  /** Live rotating lines describing what is being checked right now. */
  lines: readonly string[];
  /** Optional retry notice when the model is temporarily busy. */
  notice?: ReactNode;
  /** `inline` for calm display directly inside a running CheckResultRow; `panel` for a standalone card. */
  variant?: "inline" | "panel";
};

/** Calm running surface: live rotating chain-of-thought ActivityLog paired with a sleek sweeping
 * Progress bar and no percentage clutter. */
function CheckResultActivity({
  percent,
  progressLabel,
  lines,
  notice,
  variant = "panel",
  className,
  ...props
}: CheckResultActivityProps) {
  return (
    <div
      data-slot="check-result-activity"
      data-variant={variant}
      className={cn(
        "flex flex-col items-center text-center",
        variant === "inline"
          ? "gap-4 border-t border-border/60 px-6 pt-5 pb-6"
          : "gap-5 px-6 py-10",
        className,
      )}
      {...props}
    >
      <ActivityLog lines={lines} className="max-w-xl" />
      <div className="flex w-full max-w-sm flex-col items-center gap-2">
        <Progress
          working
          size="sm"
          value={percent}
          aria-label="Analysis progress"
          getValueLabel={() => progressLabel}
        />
        {notice ? (
          <p role="status" className="text-sm text-muted-foreground">
            {notice}
          </p>
        ) : null}
      </div>
    </div>
  );
}

type CheckResultDialogSurfaceProps = Omit<ComponentProps<"div">, "title"> & {
  /** Item name in the modal header (e.g. FileName). */
  title: ReactNode;
  /** Quiet metadata line (e.g. "English (US) · 4 min ago"). */
  description?: ReactNode;
  /** Verdict pill beside the title. */
  badge?: ReactNode;
  /** Position in the batch ("1 of 14") for quick previous/next asset navigation. */
  position?: ReactNode;
  /** Navigates to the previous asset in the session. */
  onPrevious?: () => void;
  /** Navigates to the next asset in the session. */
  onNext?: () => void;
  /** Whether a previous asset exists. */
  hasPrevious?: boolean;
  /** Whether a next asset exists. */
  hasNext?: boolean;
  /** Optional header actions (e.g. overflow menu). */
  actions?: ReactNode;
  /** Optional stale-run banner tucked beneath the header. */
  notice?: ReactNode;
  /** Called when the close button is clicked. */
  onClose?: () => void;
  /** Left half: vertical video player, static image preview, or scrollable AnnotatedText. */
  media: ReactNode;
  /** Right half: breathable category filter pills and expandable finding cards or pass checklist. */
  children: ReactNode;
};

/** Two-half full-screen inspection surface: warm cream backdrop holding the media stage on the
 * left and big, breathable white review cards on the right. Can render inside CheckResultDialog
 * or inline in a dedicated detail route. */
function CheckResultInspectSurface({
  title,
  description,
  badge,
  position,
  onPrevious,
  onNext,
  hasPrevious = true,
  hasNext = true,
  actions,
  notice,
  onClose,
  media,
  children,
  className,
  ...props
}: CheckResultDialogSurfaceProps) {
  return (
    <div
      data-slot="check-result-inspect"
      className={cn(
        "surface-muted flex h-full min-h-0 flex-col overflow-hidden rounded-3xl text-foreground",
        className,
      )}
      {...props}
    >
      <header className="flex flex-col border-b border-border/70">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-3.5">
            <div className="flex min-w-0 flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="min-w-0 text-heading text-foreground">{title}</h2>
                {badge}
              </div>
              {description ? (
                <p className="truncate text-sm text-muted-foreground">{description}</p>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {position ? (
              <span className="mr-1 text-sm tabular-nums text-muted-foreground">{position}</span>
            ) : null}
            {onPrevious || onNext ? (
              <div className="flex items-center gap-1">
                <IconButton
                  label="Previous asset"
                  variant="secondary"
                  size="icon-sm"
                  disabled={!hasPrevious}
                  onClick={onPrevious}
                >
                  <ArrowLeft />
                </IconButton>
                <IconButton
                  label="Next asset"
                  variant="secondary"
                  size="icon-sm"
                  disabled={!hasNext}
                  onClick={onNext}
                >
                  <ArrowRight />
                </IconButton>
              </div>
            ) : null}
            {actions}
            {onClose && (onPrevious || onNext || actions) ? (
              <span aria-hidden className="mx-1 h-5 w-px bg-border" />
            ) : null}
            {onClose ? (
              <IconButton label="Close review" variant="secondary" size="icon-sm" onClick={onClose}>
                <X />
              </IconButton>
            ) : null}
          </div>
        </div>

        {notice ? <div className="px-6 pb-4 sm:px-8">{notice}</div> : null}
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(340px,38%)_minmax(0,1fr)] lg:overflow-hidden">
        <div
          data-slot="check-result-media-stage"
          className="flex min-h-0 flex-col items-center justify-center p-5 sm:p-6 lg:pr-3"
        >
          {media}
        </div>

        <div
          data-slot="check-result-review-pane"
          className="scroll-area flex min-h-0 flex-col gap-5 px-5 py-5 sm:px-6 sm:py-6 lg:overflow-y-auto lg:pl-3 lg:pr-6"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

type CheckResultDialogProps = Omit<CheckResultDialogSurfaceProps, "onClose"> & {
  /** Controls whether the full-screen inspection modal is open. */
  open: boolean;
  /** Called when the user closes the modal (Escape, backdrop click, or close button). */
  onOpenChange: (open: boolean) => void;
};

/** Full-screen modal wrapper around CheckResultInspectSurface, keeping the session list clean
 * while giving the selected asset generous desktop space to breathe. */
function CheckResultDialog({
  open,
  onOpenChange,
  title,
  ...surfaceProps
}: CheckResultDialogProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/35 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          ref={contentRef}
          aria-describedby={undefined}
          tabIndex={-1}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            contentRef.current?.focus();
          }}
          className="fixed inset-4 z-50 mx-auto max-w-7xl rounded-3xl shadow-overlay outline-none sm:inset-6 lg:inset-8"
        >
          <DialogPrimitive.Title className="sr-only">
            {typeof title === "string" ? title : "Asset review"}
          </DialogPrimitive.Title>
          <CheckResultInspectSurface
            title={title}
            onClose={() => onOpenChange(false)}
            {...surfaceProps}
          />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export {
  CheckResultActivity,
  CheckResultDialog,
  CheckResultGroup,
  CheckResultInspectSurface,
  CheckResultRow,
};
