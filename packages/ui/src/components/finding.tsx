"use client";

import { Check, ChevronDown, Eye } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useState } from "react";
import { HeightReveal } from "../internal/height-reveal";
import { toneColorClassName } from "../internal/tone-styles";
import { cn } from "../lib/utils";
import { Badge } from "./badge";

type FindingTone = "destructive" | "warning" | "info";

export type FindingFilterOption = {
  id: string;
  label: string;
  count?: number;
};

type FindingFilterBarProps = Omit<ComponentProps<"div">, "children"> & {
  /** Category filter pills ("All", "Typos", "Disclaimers", "Passed"). */
  items: readonly FindingFilterOption[];
  /** Currently selected category id. */
  value: string;
  /** Called when the user switches category. */
  onValueChange: (id: string) => void;
};

/** Big, bubbly category filter pills: solid black ink when active, surface-aware control pills
 * at rest (warm cream on white pages, crisp pure white inside cream inspection surfaces). */
function FindingFilterBar({
  items,
  value,
  onValueChange,
  className,
  ...props
}: FindingFilterBarProps) {
  return (
    <div
      data-slot="finding-filter-bar"
      role="group"
      aria-label="Filter findings"
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onValueChange(item.id)}
            className={cn(
              "inline-flex h-control-sm items-center gap-2 rounded-full px-4 text-sm font-medium outline-none",
              "transition-[color,background-color,box-shadow] duration-(--duration-fast) ease-out-expo",
              "focus-visible:focus-ring",
              active
                ? "bg-primary text-primary-foreground"
                : "bg-control text-foreground hover:control-edge",
            )}
          >
            <span>{item.label}</span>
            {item.count !== undefined ? (
              <span
                className={cn(
                  "tabular-nums",
                  active ? "text-primary-foreground/75" : "text-muted-foreground",
                )}
              >
                {item.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

type FindingCardProps = Omit<ComponentProps<"article">, "title" | "onSelect"> & {
  /** Severity tone controlling the single subtle status pill. */
  tone?: FindingTone;
  /** Short status label ("Flagged", "Unsure"). */
  statusLabel?: string;
  /** Big, clear finding title. */
  title: ReactNode;
  /** Optional single-line preview shown while collapsed so rows scan effortlessly. */
  preview?: ReactNode;
  /** Optional clickable timestamp pill ("0:17") that jumps playback. */
  location?: ReactNode;
  /** Optional compact icon action in the header right (such as Report a problem). */
  headerAction?: ReactNode;
  /** Optional quiet badge beside the severity pill. */
  trailing?: ReactNode;
  /** Whether this card is currently selected and expanded. */
  selected?: boolean;
  /** Called when the user clicks the card to inspect it (and jump media/text). */
  onSelect?: () => void;
};

/** Breathable pure-white card for one finding inside the full-screen review dialog: shows only
 * status, timestamp, and title at rest; smoothly opens narrative, diff, rule and facts on click. */
function FindingCard({
  tone = "destructive",
  statusLabel,
  title,
  preview,
  location,
  headerAction,
  trailing,
  selected = false,
  onSelect,
  className,
  children,
  ...props
}: FindingCardProps) {
  const contentId = useId();
  const label = statusLabel ?? (tone === "destructive" ? "Flagged" : tone === "warning" ? "Unsure" : "Note");

  return (
    <article
      data-slot="finding-card"
      data-tone={tone}
      data-selected={selected || undefined}
      className={cn(
        "surface-card relative isolate overflow-hidden rounded-2xl transition-[box-shadow] duration-(--duration-fast) ease-out-expo",
        selected ? "inset-ring-2 inset-ring-primary" : "hover:control-edge",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-2.5 p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={tone === "destructive" ? "destructive" : tone === "warning" ? "warning" : "info"}
              size="sm"
            >
              {label}
            </Badge>
            {trailing}
          </div>
          <div className="relative z-10 flex shrink-0 items-center gap-1.5">
            {location}
            {headerAction}
            <ChevronDown
              aria-hidden
              className={cn(
                "size-4 text-muted-foreground transition-transform duration-(--duration-base) ease-out-expo",
                selected && "rotate-180 text-foreground",
              )}
            />
          </div>
        </div>

        <button
          type="button"
          aria-expanded={selected}
          aria-controls={selected ? contentId : undefined}
          onClick={onSelect}
          className="min-w-0 text-left outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:focus-ring-inset"
        >
          <span className="block text-base font-medium text-foreground text-pretty">{title}</span>
        </button>

        {preview && !selected ? (
          <p className="truncate text-sm text-muted-foreground">{preview}</p>
        ) : null}
      </div>

      {children ? (
        <HeightReveal open={selected} id={contentId}>
          <div className="relative z-10 flex flex-col gap-3.5 px-5 pt-0 pb-5">{children}</div>
        </HeightReveal>
      ) : null}
    </article>
  );
}

type FindingDiffProps = ComponentProps<"div"> & {
  /** Wording detected in the asset. */
  before?: ReactNode;
  /** Suggested replacement wording. */
  after?: ReactNode;
  /** Label above the detected wording ("Found"). */
  beforeLabel?: string;
  /** Label above the replacement ("Suggested"). */
  afterLabel?: string;
};

/** Unified two-column comparison panel of found wording and suggested wording. */
function FindingDiff({
  before,
  after,
  beforeLabel = "Found",
  afterLabel = "Suggested",
  className,
  ...props
}: FindingDiffProps) {
  if (!before && !after) return null;
  const both = Boolean(before && after);

  return (
    <div
      data-slot="finding-diff"
      className={cn(
        "surface-muted grid grid-cols-1 overflow-hidden rounded-xl",
        both && "divide-y divide-border/70 sm:grid-cols-2 sm:divide-x sm:divide-y-0",
        className,
      )}
      {...props}
    >
      {before ? (
        <div className="flex min-w-0 flex-col gap-1 px-4 py-3">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-destructive-foreground">
            <span aria-hidden className="size-1.5 rounded-full bg-destructive" />
            {beforeLabel}
          </span>
          <p className="text-sm text-foreground text-pretty wrap-break-word">{before}</p>
        </div>
      ) : null}
      {after ? (
        <div className="flex min-w-0 flex-col gap-1 px-4 py-3">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success-foreground">
            <span aria-hidden className="size-1.5 rounded-full bg-success" />
            {afterLabel}
          </span>
          <p className="text-sm text-foreground text-pretty wrap-break-word">{after}</p>
        </div>
      ) : null}
    </div>
  );
}

type FindingNoteProps = ComponentProps<"div"> & {
  /** Short heading explaining the callout ("Why unsure"). */
  label?: string;
  /** Optional leading icon; defaults to Eye. */
  icon?: ReactNode;
};

/** Calm inline callout explaining why a finding was marked uncertain. */
function FindingNote({
  label = "Why unsure",
  icon,
  children,
  className,
  ...props
}: FindingNoteProps) {
  return (
    <div
      data-slot="finding-note"
      className={cn(
        "surface-muted flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm",
        className,
      )}
      {...props}
    >
      <span aria-hidden className="mt-0.5 shrink-0 text-warning-foreground [&>svg]:size-4">
        {icon ?? <Eye />}
      </span>
      <div className="min-w-0 flex-1 text-pretty">
        <span className="font-medium text-foreground">{label}: </span>
        <span className="text-muted-foreground">{children}</span>
      </div>
    </div>
  );
}

const RULE_CLAMP_THRESHOLD = 110;

type FindingRuleTextProps = Omit<ComponentProps<"div">, "children"> & {
  /** Full rule text; clamps cleanly to two lines with a toggle when long. */
  text: string;
};

/** Long rule quote with an inline "Show more" / "Show less" toggle when it exceeds two lines. */
function FindingRuleText({ text, className, ...props }: FindingRuleTextProps) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const isLong = text.length > RULE_CLAMP_THRESHOLD;

  return (
    <div
      data-slot="finding-rule-text"
      className={cn("flex min-w-0 flex-col items-start gap-1", className)}
      {...props}
    >
      <p
        id={id}
        className={cn(
          "min-w-0 text-sm text-foreground text-pretty wrap-break-word",
          isLong && !expanded && "line-clamp-2",
        )}
      >
        {text}
      </p>
      {isLong ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded((current) => !current)}
          className="text-sm font-medium text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:focus-ring"
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      ) : null}
    </div>
  );
}

export type FindingFact = {
  label: string;
  value: ReactNode;
};

type FindingFactsProps = ComponentProps<"dl"> & {
  /** Structured label/value evidence pairs. */
  items: readonly FindingFact[];
};

/** Clean evidence metadata rows directly inside an expanded FindingCard. */
function FindingFacts({ items, className, ...props }: FindingFactsProps) {
  if (items.length === 0) return null;

  return (
    <dl
      data-slot="finding-facts"
      className={cn("flex flex-col gap-2.5 border-t border-border/60 pt-3 text-sm", className)}
      {...props}
    >
      {items.map((item) => (
        <div key={item.label} className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">{item.label}</dt>
          <dd className="min-w-0 text-foreground text-pretty wrap-break-word">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export type TextAnnotation = {
  id: string;
  /** Exact substring inside `text` to highlight. */
  quote: string;
  tone: FindingTone;
};

type AnnotatedSegment =
  | { kind: "plain"; text: string }
  | { kind: "mark"; text: string; annotation: TextAnnotation };

function buildAnnotatedSegments(
  text: string,
  annotations: readonly TextAnnotation[],
): AnnotatedSegment[] {
  const ranges: { start: number; end: number; annotation: TextAnnotation }[] = [];
  const lowerText = text.toLowerCase();

  for (const annotation of annotations) {
    if (!annotation.quote) continue;
    const index = lowerText.indexOf(annotation.quote.toLowerCase());
    if (index === -1) continue;
    const end = index + annotation.quote.length;
    const overlaps = ranges.some((existing) => index < existing.end && end > existing.start);
    if (!overlaps) {
      ranges.push({ start: index, end, annotation });
    }
  }

  ranges.sort((a, b) => a.start - b.start);
  const segments: AnnotatedSegment[] = [];
  let cursor = 0;

  for (const range of ranges) {
    if (range.start > cursor) {
      segments.push({ kind: "plain", text: text.slice(cursor, range.start) });
    }
    segments.push({
      kind: "mark",
      text: text.slice(range.start, range.end),
      annotation: range.annotation,
    });
    cursor = range.end;
  }
  if (cursor < text.length) {
    segments.push({ kind: "plain", text: text.slice(cursor) });
  }
  return segments;
}

type AnnotatedTextProps = Omit<ComponentProps<"div">, "onSelect"> & {
  /** Full text copy being reviewed (captions, ad copy, script). */
  text: string;
  /** Phrases inside `text` linked to findings. */
  annotations: readonly TextAnnotation[];
  /** Currently selected annotation id; receives a crisp ink underline and outline. */
  activeId?: string;
  /** Called when the user clicks a highlighted phrase in the copy. */
  onSelect?: (id: string) => void;
  /** Optional header label above the reading canvas ("Ad copy"). */
  label?: string;
};

/** Scrollable white reading canvas for text assets that highlights flagged and unsure phrases
 * inline so reviewers can jump between copy and findings in one click. */
function AnnotatedText({
  text,
  annotations,
  activeId,
  onSelect,
  label = "Copy",
  className,
  ...props
}: AnnotatedTextProps) {
  const segments = buildAnnotatedSegments(text, annotations);

  return (
    <div
      data-slot="annotated-text"
      className={cn(
        "surface-card flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl",
        className,
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-6 py-4">
        <span className="truncate text-sm font-medium text-foreground">{label}</span>
        <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
          {text.length} characters
        </span>
      </div>
      <div className="scroll-area flex-1 overflow-y-auto px-6 py-5">
        <p className="whitespace-pre-wrap text-base text-foreground">
          {segments.map((segment, index) => {
            if (segment.kind === "plain") {
              return <span key={index}>{segment.text}</span>;
            }
            const active = segment.annotation.id === activeId;
            return (
              <button
                key={segment.annotation.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelect?.(segment.annotation.id)}
                className={cn(
                  "inline rounded-sm px-1.5 py-0.5 text-left font-medium text-foreground outline-none",
                  "transition-[background-color,color] duration-(--duration-fast) ease-out-expo",
                  "focus-visible:focus-ring",
                  toneColorClassName[segment.annotation.tone],
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-tone-light hover:bg-tone-pill-hover",
                )}
              >
                {segment.text}
              </button>
            );
          })}
        </p>
      </div>
    </div>
  );
}

type CheckStatusListProps = ComponentProps<"ul">;

/** Breathable list of checks that passed cleanly. */
function CheckStatusList({ className, ...props }: CheckStatusListProps) {
  return (
    <ul
      data-slot="check-status-list"
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    />
  );
}

type CheckStatusRowProps = Omit<ComponentProps<"li">, "title"> & {
  /** Check name ("Typos", "Disclaimers", "Video quality"). */
  title: ReactNode;
  /** Concise outcome summary. */
  description?: ReactNode;
  /** `pass` shows a subtle green check; `unsure` shows an olive eye. */
  verdict?: "pass" | "unsure";
  /** Optional quiet hover action such as Report missed problem. */
  action?: ReactNode;
};

/** Pure-white card row for one passing check inside the review dialog. */
function CheckStatusRow({
  title,
  description,
  verdict = "pass",
  action,
  className,
  ...props
}: CheckStatusRowProps) {
  const isPass = verdict === "pass";

  return (
    <li
      data-slot="check-status-row"
      data-verdict={verdict}
      className={cn(
        "group/check-row surface-card flex min-w-0 items-start gap-3.5 rounded-2xl px-5 py-3.5 text-sm",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full [&>svg]:size-3.5",
          isPass ? "bg-fieldtrip-green-light text-foreground" : "bg-fieldtrip-yellow-light text-foreground",
        )}
      >
        {isPass ? <Check /> : <Eye />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-base font-medium text-foreground text-pretty">{title}</span>
        {description ? (
          <p className="text-sm text-muted-foreground text-pretty">{description}</p>
        ) : null}
      </div>
      {action ? <div className="flex shrink-0 items-center">{action}</div> : null}
    </li>
  );
}

export {
  AnnotatedText,
  CheckStatusList,
  CheckStatusRow,
  FindingCard,
  FindingDiff,
  FindingFacts,
  FindingFilterBar,
  FindingNote,
  FindingRuleText,
};
export type { FindingTone };
