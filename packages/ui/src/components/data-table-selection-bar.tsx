"use client";

import { EllipsisIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useRef, useState } from "react";

import { cn } from "../lib/utils";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { IconButton } from "./icon-button";
import { useOverlayMotion } from "../internal/overlay-motion";

export type DataTableSelectionAction = {
  label: string;
  /** Leads the label; on a narrow bar it stands alone in a round button, with the label as its tooltip. */
  icon: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
  /** The bar's main action, in ink. Put it first. */
  primary?: boolean;
};

export type DataTableSelectionBarProps = {
  selectedCount: number;
  onClear: () => void;
  /** The bulk actions, the main one first. On a narrow bar the pill stays one line: each action is a round icon button, and from three actions on, all but the first go in a "…" menu. */
  actions?: DataTableSelectionAction[];
  clearLabel?: string;
  /** Positions the bar; floats at the bottom centre of the viewport by default. */
  className?: string;
  /** `floating` appears over the page once something is selected; `inline` sits above the list and stays, with select-all and a summary. */
  variant?: "floating" | "inline";
  /** How many rows can be selected, for "2 of 5 selected". */
  totalCount?: number;
  /** Adds a select-all checkbox to the inline bar; checking it again once all are selected clears. */
  onSelectAll?: () => void;
  selectAllLabel?: string;
  /** A line under the count, such as what the selection adds up to. */
  summary?: ReactNode;
};

type ActionSize = "sm" | "default";

// The switch to round buttons follows the bar's own width, not the window's: an inline bar in a
// narrow column on a wide screen would otherwise squeeze its count under labelled actions.
const BAR_FORM = {
  inline: { labelled: "@max-3xl/selection-bar:hidden", compact: "@3xl/selection-bar:hidden" },
  floating: { labelled: "@max-2xl/selection-bar:hidden", compact: "@2xl/selection-bar:hidden" },
} as const;

type BarForm = (typeof BAR_FORM)[keyof typeof BAR_FORM];

const ICON_SIZE = { sm: "icon-sm", default: "icon" } as const;

// Two round buttons fit beside the count and Clear on a 390px phone; a third would push the bar off
// the screen, so from three actions on the first keeps its button and the rest share the menu.
const COMPACT_BUTTON_LIMIT = 2;

const MENU_GAP = 4;

type MenuSide = "top" | "bottom";

// The menu clears the whole pill, not only its trigger. The inline bar grows when its summary wraps,
// so a fixed sideOffset would cover its edge; the distance is measured when the menu opens.
function getMenuOffset(trigger: HTMLElement, side: MenuSide) {
  const bar = trigger.closest("[data-slot='data-table-selection-bar']");
  if (!bar) return MENU_GAP;
  const triggerBox = trigger.getBoundingClientRect();
  const barBox = bar.getBoundingClientRect();
  const triggerToBarEdge =
    side === "top" ? triggerBox.top - barBox.top : barBox.bottom - triggerBox.bottom;
  return triggerToBarEdge + MENU_GAP;
}

function getCountLabel(selectedCount: number, totalCount: number | undefined) {
  if (selectedCount === 0) return "None selected";
  return totalCount === undefined
    ? `${selectedCount} selected`
    : `${selectedCount} of ${totalCount} selected`;
}

function SelectionActions({
  actions,
  size,
  menuSide,
  form,
  inverted = false,
}: {
  actions: DataTableSelectionAction[];
  size: ActionSize;
  menuSide: MenuSide;
  form: BarForm;
  inverted?: boolean;
}) {
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const [menuOffset, setMenuOffset] = useState(MENU_GAP);
  const compactButtons =
    actions.length > COMPACT_BUTTON_LIMIT ? actions.slice(0, COMPACT_BUTTON_LIMIT - 1) : actions;
  const compactMenuActions = actions.slice(compactButtons.length);
  const variantOf = (action: DataTableSelectionAction) => (action.primary ? "default" : "ghost");
  const invertedClass = (primary?: boolean) =>
    inverted
      ? primary
        ? "bg-card text-foreground hover:bg-card/90! focus-visible:outline-primary-foreground!"
        : "text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground data-[state=open]:bg-primary-foreground/15 data-[state=open]:text-primary-foreground focus-visible:outline-primary-foreground!"
      : undefined;

  return (
    <>
      {actions.map((action) => (
        <Button
          key={action.label}
          variant={variantOf(action)}
          size={size}
          disabled={action.disabled}
          onClick={action.onSelect}
          className={cn(form.labelled, invertedClass(action.primary))}
        >
          {action.icon}
          {action.label}
        </Button>
      ))}
      {compactButtons.map((action) => (
        <IconButton
          key={action.label}
          label={action.label}
          variant={variantOf(action)}
          size={ICON_SIZE[size]}
          disabled={action.disabled}
          onClick={action.onSelect}
          className={cn(form.compact, invertedClass(action.primary))}
        >
          {action.icon}
        </IconButton>
      ))}
      {compactMenuActions.length > 0 ? (
        <DropdownMenu
          onOpenChange={(open) => {
            if (open && menuTriggerRef.current) {
              setMenuOffset(getMenuOffset(menuTriggerRef.current, menuSide));
            }
          }}
        >
          <DropdownMenuTrigger asChild ref={menuTriggerRef}>
            <IconButton
              label="More actions"
              variant="ghost"
              size={ICON_SIZE[size]}
              className={cn(form.compact, invertedClass(false))}
            >
              <EllipsisIcon />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side={menuSide} sideOffset={menuOffset}>
            {compactMenuActions.map((action) => (
              <DropdownMenuItem
                key={action.label}
                disabled={action.disabled}
                onSelect={action.onSelect}
              >
                {action.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </>
  );
}

function ClearSelection({
  label,
  size,
  onClear,
  form,
  inverted = false,
}: {
  label: string;
  size: ActionSize;
  onClear: () => void;
  form: BarForm;
  inverted?: boolean;
}) {
  const toneClass = inverted
    ? "text-primary-foreground/75 hover:bg-primary-foreground/15 hover:text-primary-foreground focus-visible:outline-primary-foreground!"
    : "text-muted-foreground";
  return (
    <>
      <Button
        variant="ghost"
        size={size}
        className={cn(toneClass, form.labelled)}
        onClick={onClear}
      >
        {label}
      </Button>
      <IconButton
        label={label}
        variant="ghost"
        size={ICON_SIZE[size]}
        className={cn(toneClass, form.compact)}
        onClick={onClear}
      >
        <XIcon />
      </IconButton>
    </>
  );
}

function InlineSelectionBar({
  selectedCount,
  onClear,
  actions = [],
  clearLabel = "Clear",
  className,
  totalCount,
  onSelectAll,
  selectAllLabel,
  summary,
}: DataTableSelectionBarProps) {
  const allSelected = totalCount !== undefined && totalCount > 0 && selectedCount >= totalCount;
  return (
    <div
      role="toolbar"
      aria-label="Bulk actions"
      data-slot="data-table-selection-bar"
      data-variant="inline"
      className={cn(
        "@container/selection-bar flex min-w-0 items-center gap-(--gap-md) rounded-full surface-muted px-5 py-3.5",
        className,
      )}
    >
      {onSelectAll ? (
        <Checkbox
          aria-label={selectAllLabel}
          checked={allSelected ? true : selectedCount > 0 ? "indeterminate" : false}
          disabled={totalCount === 0}
          onCheckedChange={(checked) => (checked === true ? onSelectAll() : onClear())}
        />
      ) : null}
      <div className="flex min-w-min flex-1 flex-col gap-0.5">
        <span aria-live="polite" className="text-sm font-medium whitespace-nowrap tabular-nums">
          {getCountLabel(selectedCount, totalCount)}
        </span>
        {summary ? <span className="text-sm text-pretty text-muted-foreground">{summary}</span> : null}
      </div>
      {(!onSelectAll && selectedCount > 0) || actions.length > 0 ? (
        <div className="flex shrink-0 items-center gap-(--gap-sm)">
          {!onSelectAll && selectedCount > 0 ? (
            <ClearSelection label={clearLabel} size="sm" onClear={onClear} form={BAR_FORM.inline} />
          ) : null}
          <SelectionActions actions={actions} size="default" menuSide="bottom" form={BAR_FORM.inline} />
        </div>
      ) : null}
    </div>
  );
}

function FloatingSelectionBar({
  selectedCount,
  onClear,
  actions = [],
  clearLabel = "Clear",
  className,
  totalCount,
}: DataTableSelectionBarProps) {
  const { panel } = useOverlayMotion();
  const countLabel = getCountLabel(selectedCount, totalCount);

  // The live region stays mounted outside the animated bar: a region announces changes to content
  // it already had, so one created with the first "1 selected" would never read it.
  return (
    <>
      <span aria-live="polite" className="sr-only">
        {selectedCount > 0 ? countLabel : ""}
      </span>
      <AnimatePresence>
      {selectedCount > 0 ? (
        <div
          key="data-table-selection-bar"
          className={cn(
            "@container/selection-bar pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4",
            className,
          )}
        >
          <motion.div
            role="toolbar"
            aria-label="Bulk actions"
            data-slot="data-table-selection-bar"
            data-variant="floating"
            {...panel}
            className={cn(
              "pointer-events-auto flex h-14 items-center gap-2 rounded-full bg-primary py-2 pr-2.5 pl-6 text-primary-foreground shadow-floating",
            )}
          >
            <span className="pr-2 text-sm font-medium whitespace-nowrap tabular-nums">
              {countLabel}
            </span>
            <SelectionActions
              actions={actions}
              size="sm"
              menuSide="top"
              form={BAR_FORM.floating}
              inverted
            />
            <ClearSelection
              label={clearLabel}
              size="sm"
              onClear={onClear}
              form={BAR_FORM.floating}
              inverted
            />
          </motion.div>
        </div>
      ) : null}
      </AnimatePresence>
    </>
  );
}

export function DataTableSelectionBar({
  variant = "floating",
  selectAllLabel = "Select all",
  ...props
}: DataTableSelectionBarProps) {
  const barProps = { selectAllLabel, ...props };
  return variant === "inline" ? (
    <InlineSelectionBar {...barProps} />
  ) : (
    <FloatingSelectionBar {...barProps} />
  );
}
