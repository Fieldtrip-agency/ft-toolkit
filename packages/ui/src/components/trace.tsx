"use client";

import { Check, ChevronDown, CircleAlert } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
  useId,
  useState,
} from "react";
import { HeightReveal } from "../internal/height-reveal";
import { cn } from "../lib/utils";
import { Spinner } from "./spinner";

type TraceStatus = "pending" | "running" | "done" | "error";
type TraceTone = "success" | "warning" | "info" | "destructive" | "neutral";
type TraceSize = "sm" | "md";

const TraceSizeContext = createContext<TraceSize>("md");

// A step's details start under its title: the row's inset, the mark and the gap after it. Actions
// overhang the line by the row's padding, so an icon button does not make its row taller than the rest.
const SIZE = {
  sm: {
    row: "min-h-7 gap-2 py-1 text-sm",
    mark: "h-5 w-4 [&_svg]:size-3.5",
    ring: "size-2.5",
    actions: "-my-0.5",
    details: "pl-8",
  },
  md: {
    row: "min-h-8 gap-2.5 py-1.5 text-item",
    mark: "h-5 w-5 [&_svg]:size-4",
    ring: "size-3",
    actions: "-my-1.5",
    details: "pl-9.5",
  },
} as const satisfies Record<TraceSize, Record<string, string>>;

// Marks take a tone's readable pair, not its base: an icon needs 3:1 on white, and warning's yellow
// base does not reach it.
const TONE_MARK: Record<TraceTone, string> = {
  success: "text-success-foreground",
  warning: "text-warning-foreground",
  info: "text-info-foreground",
  destructive: "text-destructive",
  neutral: "text-muted-foreground",
};

const STATUS_LABEL: Record<TraceStatus, string> = {
  pending: "Not started",
  running: "In progress",
  done: "Done",
  error: "Failed",
};

const TITLE: Record<TraceStatus, string> = {
  pending: "text-muted-foreground",
  running: "text-shimmer",
  done: "text-foreground",
  error: "text-foreground",
};

type TraceProps = ComponentProps<"ol"> & {
  /** `sm` for an agent's working steps beside the answer they lead to; `md` (default) when the steps
   * are the content, such as the checks of a review. */
  size?: TraceSize;
};

/** The steps of a piece of work, one line each with its status: what an agent did, a plan, a review's
 * checks. Every AI pattern (reasoning, chain of thought, a tool call, a plan) is a Trace. */
function Trace({ size = "md", className, ...props }: TraceProps) {
  return (
    <TraceSizeContext.Provider value={size}>
      <ol data-slot="trace" data-size={size} className={cn("flex min-w-0 flex-col", className)} {...props} />
    </TraceSizeContext.Provider>
  );
}

type TraceStepProps = Omit<ComponentProps<"li">, "title"> & {
  title: ReactNode;
  /** `running` spins the mark and sweeps the title; `pending` is muted; `error` marks it red. */
  status?: TraceStatus;
  /** The mark of a finished step, such as a Search icon; a check when omitted. */
  icon?: ReactNode;
  /** Colours a finished step's mark, for a step whose outcome is a status (a check that passed). */
  tone?: TraceTone;
  /** Quiet text after the title: a count, a duration, where it happened. */
  description?: ReactNode;
  /** Controls at the end of the line, outside the toggle. */
  actions?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The step's details; with them the line opens and closes. A nested Trace lines up under the title. */
  children?: ReactNode;
};

// A pending step is an empty ring a little smaller than the icons beside it: a full-size circle
// outweighs a thin check.
function StepMark({
  status,
  icon,
  tone,
  size,
}: Pick<TraceStepProps, "status" | "icon" | "tone"> & { size: TraceSize }) {
  if (status === "running") return <Spinner />;
  if (status === "pending") {
    return (
      <span className={cn("rounded-full border-[1.5px] border-subtle-foreground", SIZE[size].ring)} />
    );
  }
  if (status === "error") {
    return <span className={TONE_MARK.destructive}>{icon ?? <CircleAlert aria-hidden />}</span>;
  }
  return <span className={TONE_MARK[tone ?? "neutral"]}>{icon ?? <Check aria-hidden />}</span>;
}

function TraceStep({
  title,
  status = "done",
  icon,
  tone,
  description,
  actions,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  children,
  className,
  ...props
}: TraceStepProps) {
  const size = useContext(TraceSizeContext);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolledOpen;
  const detailsId = useId();
  const opens = children != null;
  const toggle = () => {
    setUncontrolledOpen(!open);
    onOpenChange?.(!open);
  };

  const text = (
    <span className="min-w-0 text-pretty">
      <span className="sr-only">{STATUS_LABEL[status]}: </span>
      <span data-slot="trace-title" className={cn(TITLE[status], description && "mr-2")}>
        {title}
      </span>
      {/* One box, so a description that does not fit moves under the title whole instead of breaking
          after its first word; the gap is the title's margin, so the moved line starts flush. */}
      {description ? (
        <span
          data-slot="trace-description"
          className="inline-block text-sm text-muted-foreground tabular-nums"
        >
          {description}
        </span>
      ) : null}
    </span>
  );

  return (
    <li data-slot="trace-step" data-status={status} className={cn("min-w-0", className)} {...props}>
      <div
        className={cn(
          "relative flex items-start rounded-md px-2 transition-[background-color] duration-(--duration-fast) ease-out-expo",
          SIZE[size].row,
          opens &&
            "has-[[data-slot=trace-trigger]:hover]:bg-hover has-[[data-slot=trace-trigger]:focus-visible]:bg-hover",
        )}
      >
        <span
          aria-hidden
          className={cn("flex shrink-0 items-center justify-center", SIZE[size].mark)}
        >
          <StepMark status={status} icon={icon} tone={tone} size={size} />
        </span>
        {opens ? (
          // The toggle's ::after covers the line, so a click anywhere opens it while the actions,
          // raised above it, keep their own clicks.
          <button
            type="button"
            data-slot="trace-trigger"
            aria-expanded={open}
            aria-controls={open ? detailsId : undefined}
            onClick={toggle}
            className="group/trace-trigger flex min-w-0 items-start gap-1.5 text-left outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:focus-ring-inset"
          >
            {text}
            <span aria-hidden className={cn("flex shrink-0 items-center", SIZE[size].mark)}>
              <ChevronDown
                className={cn(
                  "text-subtle-foreground transition-[color,rotate] duration-(--duration-base) ease-out-expo group-hover/trace-trigger:text-foreground",
                  open && "rotate-180",
                )}
              />
            </span>
          </button>
        ) : (
          text
        )}
        {actions ? (
          <span
            className={cn(
              "relative z-10 ml-auto flex shrink-0 items-center gap-1 pl-2",
              SIZE[size].actions,
            )}
          >
            {actions}
          </span>
        ) : null}
      </div>
      {opens ? (
        <HeightReveal open={open} id={detailsId} data-slot="trace-details">
          <div
            className={cn(
              "pr-2 pb-2 text-sm [&>[data-slot=trace]]:-ml-2",
              SIZE[size].details,
            )}
          >
            {children}
          </div>
        </HeightReveal>
      ) : null}
    </li>
  );
}

export { Trace, TraceStep };
export type { TraceStatus, TraceTone };
