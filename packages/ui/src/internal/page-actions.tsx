"use client";

import { MoreHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/dropdown-menu";
import { IconButton } from "../components/icon-button";
import { cn } from "../lib/utils";

export type PageActionItem = {
  label: string;
  icon?: ReactNode;
  onSelect?: () => void;
  href?: string;
  disabled?: boolean;
  /** Primary CTA pill in dark ink. On mobile (< sm), stays visible beside the ⋯ menu unless `collapseAll` is set. */
  primary?: boolean;
  /** Destructive styling on both the button and the overflow menu item. */
  destructive?: boolean;
  /** `mobile` (default) renders as a button on desktop and folds into ⋯ on mobile; `always` keeps the action inside ⋯ at every viewport (ideal for secondary destructive actions like Blacklist/Delete). */
  overflow?: "mobile" | "always";
};

export type PageActionsProps = {
  items: PageActionItem[];
  /** On mobile (< sm), fold every action into the ⋯ menu instead of keeping the primary CTA visible. */
  collapseAll?: boolean;
  /** Accessible label for the mobile ⋯ menu trigger. */
  moreLabel?: string;
  /** Button size. Use `default` (44px) in PageHeader and `sm` (36px) in PageSection. */
  size?: "sm" | "default";
  className?: string;
};

function ActionButton({
  item,
  size,
  className,
}: {
  item: PageActionItem;
  size: "sm" | "default";
  className?: string;
}) {
  const variant = item.primary ? "default" : item.destructive ? "destructive" : "secondary";
  if (item.href && !item.disabled) {
    return (
      <Button asChild variant={variant} size={size} className={className}>
        <a href={item.href}>
          {item.icon}
          {item.label}
        </a>
      </Button>
    );
  }
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={item.disabled}
      onClick={item.onSelect}
      className={className}
    >
      {item.icon}
      {item.label}
    </Button>
  );
}

function OverflowMenu({
  items,
  moreLabel,
  size,
  className,
}: {
  items: PageActionItem[];
  moreLabel: string;
  size: "sm" | "default";
  className?: string;
}) {
  if (items.length === 0) return null;
  const regular = items.filter((item) => !item.destructive);
  const destructive = items.filter((item) => item.destructive);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton
          label={moreLabel}
          variant="secondary"
          size={size === "sm" ? "icon-sm" : "icon"}
          className={className}
        >
          <MoreHorizontal />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {regular.map((item) =>
          item.href && !item.disabled ? (
            <DropdownMenuItem key={item.label} asChild>
              <a href={item.href}>
                {item.icon}
                {item.label}
              </a>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem key={item.label} disabled={item.disabled} onSelect={item.onSelect}>
              {item.icon}
              {item.label}
            </DropdownMenuItem>
          ),
        )}
        {regular.length > 0 && destructive.length > 0 ? <DropdownMenuSeparator /> : null}
        {destructive.map((item) =>
          item.href && !item.disabled ? (
            <DropdownMenuItem key={item.label} variant="destructive" asChild>
              <a href={item.href}>
                {item.icon}
                {item.label}
              </a>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              key={item.label}
              variant="destructive"
              disabled={item.disabled}
              onSelect={item.onSelect}
            >
              {item.icon}
              {item.label}
            </DropdownMenuItem>
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Responsive row of page or section CTA buttons. On desktop (`sm:`+) inline actions render as pills
 * (with any `overflow="always"` items tucked into ⋯); on mobile (`< sm`), secondary actions (or all
 * actions with `collapseAll`) automatically collapse into one clean ⋯ menu so CTA rows never wrap
 * into a crowded cluster on narrow viewports.
 */
export function PageActions({
  items,
  collapseAll = false,
  moreLabel = "More actions",
  size = "default",
  className,
}: PageActionsProps) {
  if (items.length === 0) return null;

  const desktopInline = items.filter((item) => item.overflow !== "always");
  const desktopOverflow = items.filter((item) => item.overflow === "always");
  const shouldCollapseMobile =
    collapseAll || desktopInline.length > 1 || desktopOverflow.length > 0;
  const mobilePrimary = !collapseAll ? desktopInline.find((item) => item.primary) : undefined;
  const mobileOverflow = shouldCollapseMobile ? items.filter((item) => item !== mobilePrimary) : [];

  return (
    <div
      data-slot="page-actions"
      className={cn("flex shrink-0 items-center gap-(--gap-sm)", className)}
    >
      {/* Desktop: inline CTA pills + optional always-overflow ⋯ menu */}
      <div
        className={cn(
          "items-center gap-(--gap-sm)",
          shouldCollapseMobile ? "hidden sm:flex" : "flex",
        )}
      >
        {desktopInline.map((item) => (
          <ActionButton key={item.label} item={item} size={size} />
        ))}
        <OverflowMenu items={desktopOverflow} moreLabel={moreLabel} size={size} />
      </div>

      {/* Mobile (< sm): at most one primary CTA beside a single clean ⋯ overflow menu */}
      {shouldCollapseMobile ? (
        <div className="flex items-center gap-(--gap-sm) sm:hidden">
          {mobilePrimary ? <ActionButton item={mobilePrimary} size={size} /> : null}
          <OverflowMenu items={mobileOverflow} moreLabel={moreLabel} size={size} />
        </div>
      ) : null}
    </div>
  );
}
