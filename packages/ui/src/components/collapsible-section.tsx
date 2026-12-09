"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Slot } from "radix-ui";
import { createContext, useContext, useId, useState } from "react";
import { DURATION_SECONDS, EASING_FUNCTION } from "../lib/easing";
import { tileSurfaceClassName } from "../lib/surface";
import { cn } from "../lib/utils";

type CollapsibleContextValue = {
  open: boolean;
  toggle: () => void;
  contentId: string;
  chevron: "start" | "end";
};

const CollapsibleContext = createContext<CollapsibleContextValue | null>(null);

function useCollapsible() {
  const context = useContext(CollapsibleContext);
  if (!context) {
    throw new Error("CollapsibleTrigger/Content must be used within CollapsibleSection");
  }
  return context;
}

// Header and body read one padding, so the space around the title and around the body stays equal.
const PAD = {
  sm: "[--collapsible-pad:--spacing(3.5)] [--collapsible-disc:var(--spacing-control-xs)]",
  md: "[--collapsible-pad:--spacing(5)] [--collapsible-disc:var(--spacing-control-md)]",
};

// `card` stands beside Cards, so it takes their radius and pads its title like them (after PAD, which
// it overrides): a History card under titled cards lines up with them. Its body pads by 8px, the step
// from its 2xl corner to a tile's lg, so the white tiles it holds stay concentric with it.
const SURFACE = {
  default: "rounded-lg [--collapsible-body-pad:var(--collapsible-pad)]",
  card: "rounded-2xl [--collapsible-pad:var(--card-padding)] [--collapsible-body-pad:--spacing(2)]",
} as const;

interface CollapsibleSectionProps {
  children: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  chevron?: "start" | "end";
  size?: keyof typeof PAD;
  /** `card` takes a Card's radius and title padding and holds white tiles (Cards) 8px from its edge, for a section on the panel beside cards; `size` then has no effect. */
  variant?: keyof typeof SURFACE;
  className?: string;
}

export function CollapsibleSection({
  children,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  chevron = "end",
  size = "md",
  variant = "default",
  className,
}: CollapsibleSectionProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolledOpen;
  const contentId = useId();
  const toggle = () => {
    setUncontrolledOpen(!open);
    onOpenChange?.(!open);
  };

  return (
    <CollapsibleContext.Provider value={{ open, toggle, contentId, chevron }}>
      <div
        data-slot="collapsible-section"
        data-variant={variant}
        className={cn(
          "group/collapsible-section overflow-hidden text-card-foreground",
          tileSurfaceClassName,
          PAD[size],
          SURFACE[variant],
          className,
        )}
      >
        {children}
      </div>
    </CollapsibleContext.Provider>
  );
}

interface CollapsibleTriggerProps {
  children: React.ReactNode;
  asChild?: boolean;
  className?: string;
}

/** The bare toggle, for a header the app draws itself; CollapsibleHeader covers the usual one. */
export function CollapsibleTrigger({ children, asChild, className }: CollapsibleTriggerProps) {
  const { open, toggle, contentId } = useCollapsible();
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      type={asChild ? undefined : "button"}
      aria-expanded={open}
      aria-controls={open ? contentId : undefined}
      onClick={toggle}
      className={className}
    >
      {children}
    </Comp>
  );
}

function CollapsibleChevron() {
  const { open, chevron } = useCollapsible();
  const Icon = chevron === "start" ? ChevronRight : ChevronDown;
  return (
    <span
      data-slot="collapsible-chevron"
      aria-hidden
      className={cn(
        "flex size-(--collapsible-disc) shrink-0 items-center justify-center rounded-full bg-control text-foreground",
        "transition-[color,background-color] duration-(--duration-fast) ease-out-expo",
        "group-hover/collapsible-header:bg-primary group-hover/collapsible-header:text-primary-foreground",
        open && "bg-primary text-primary-foreground",
      )}
    >
      <Icon
        className={cn(
          "size-4 transition-transform duration-(--duration-base) ease-out-expo",
          open && (chevron === "start" ? "rotate-90" : "rotate-180"),
        )}
      />
    </span>
  );
}

interface CollapsibleHeaderProps {
  children: React.ReactNode;
  /** Quiet text beside the title, such as a date or a count. */
  meta?: React.ReactNode;
  /** Controls outside the toggle, such as a download button. */
  actions?: React.ReactNode;
  className?: string;
}

// The trigger's ::after covers the header, so a click anywhere toggles while the actions, raised
// above it, keep their own clicks. Below a 24rem container, meta and actions drop under the
// title; from there up the title row dissolves (`contents`) and every part shares one line.
export function CollapsibleHeader({ children, meta, actions, className }: CollapsibleHeaderProps) {
  const { chevron } = useCollapsible();
  const hasSecondRow = Boolean(meta || actions);

  return (
    <div data-slot="collapsible-header" className="@container/collapsible-header">
      <div
        className={cn(
          "group/collapsible-header relative isolate flex flex-wrap items-center gap-x-3 gap-y-1.5 p-(--collapsible-pad)",
          className,
        )}
      >
        <div className="flex min-w-0 basis-full items-center gap-3 @sm/collapsible-header:contents">
          {chevron === "start" && <CollapsibleChevron />}
          <CollapsibleTrigger className="min-w-0 flex-1 text-left text-heading outline-none after:absolute after:inset-0 after:rounded-lg group-data-[variant=card]/collapsible-section:after:rounded-2xl focus-visible:after:focus-ring-inset">
            <span className="block overflow-x-clip text-ellipsis whitespace-nowrap">{children}</span>
          </CollapsibleTrigger>
          {chevron === "end" && (
            <span className="flex @sm/collapsible-header:order-2">
              <CollapsibleChevron />
            </span>
          )}
        </div>
        {hasSecondRow && (
          <div
            className={cn(
              "flex min-w-0 basis-full items-center gap-3 @sm/collapsible-header:contents",
              chevron === "start" && "pl-[calc(var(--collapsible-disc)+--spacing(3))]",
            )}
          >
            {meta && (
              <span className="min-w-0 truncate text-sm text-muted-foreground @sm/collapsible-header:order-1 @sm/collapsible-header:shrink-0">
                {meta}
              </span>
            )}
            {actions && (
              <div className="relative z-10 ml-auto flex shrink-0 items-center gap-1 @sm/collapsible-header:order-3">
                {actions}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

interface CollapsibleContentProps {
  children: React.ReactNode;
  className?: string;
}

/** The animated, unpadded area; CollapsibleBody adds the section's padding. */
export function CollapsibleContent({ children, className }: CollapsibleContentProps) {
  const { open, contentId } = useCollapsible();
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          id={contentId}
          data-slot="collapsible-content"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{
            duration: reduceMotion ? 0 : DURATION_SECONDS.slow,
            ease: EASING_FUNCTION.exponential,
          }}
          className={cn("overflow-hidden", className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CollapsibleBody({ children, className }: CollapsibleContentProps) {
  return (
    <CollapsibleContent>
      <div
        data-slot="collapsible-body"
        className={cn("p-(--collapsible-body-pad) pt-0", className)}
      >
        {children}
      </div>
    </CollapsibleContent>
  );
}

export { useCollapsible };
