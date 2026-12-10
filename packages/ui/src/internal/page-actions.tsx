"use client";

import { MoreHorizontal } from "lucide-react";
import { Portal } from "radix-ui";
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "../components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/dropdown-menu";
import { IconButton } from "../components/icon-button";
import { usePortalContainer } from "../components/portal-container";
import { cn } from "../lib/utils";

export type PageActionItem = {
  label: string;
  icon?: ReactNode;
  onSelect?: () => void;
  href?: string;
  disabled?: boolean;
  /** The page's main action: an ink pill on a wider screen, first in the phone menu. */
  primary?: boolean;
  /** Red text in a menu. As a button it stays secondary: only a delete dialog's confirm is red. */
  destructive?: boolean;
  /** `mobile` (default) is a button on a wider screen; `always` keeps it in the "…" menu there too (Blacklist, Delete). On a phone every action is in the floating menu. */
  overflow?: "mobile" | "always";
  /** The icon alone, its label the tooltip, for a toolbar's export or settings. */
  iconOnly?: boolean;
};

export type PageActionsProps = {
  items: PageActionItem[];
  /** Accessible label for the "…" menu on a wider screen. */
  moreLabel?: string;
  /** Button size. Use `default` (44px) in PageHeader and `sm` (36px) in PageSection. */
  size?: "sm" | "default";
  className?: string;
};

type ActionsSources = ReadonlyMap<string, RefObject<PageActionItem[]>>;

type ActionsRegistry = {
  register: (id: string, source: RefObject<PageActionItem[]>) => void;
  unregister: (id: string) => void;
};

const ActionsRegistryContext = createContext<ActionsRegistry | null>(null);

export const PageActionsRegistry = ActionsRegistryContext.Provider;

/** Collects every PageActions inside a Page, so a phone gets one floating menu for all of them. */
export function usePageActionsRegistry() {
  const [sources, setSources] = useState<ActionsSources>(() => new Map());
  const registry = useMemo<ActionsRegistry>(
    () => ({
      register: (id, source) => setSources((current) => new Map(current).set(id, source)),
      unregister: (id) =>
        setSources((current) => {
          if (!current.has(id)) return current;
          const next = new Map(current);
          next.delete(id);
          return next;
        }),
    }),
    [],
  );
  return { registry, sources };
}

// Registers by the actions' labels and states, not the array: a caller passes a new array every
// render, and re-registering each time would re-render the page in a loop. The ref keeps the
// callbacks current for when the menu opens.
function useFloatingRegistration(items: PageActionItem[]) {
  const registry = useContext(ActionsRegistryContext);
  const id = useId();
  const itemsRef = useRef(items);
  const signature = items
    .map((item) => [item.label, item.href, item.disabled, item.destructive, item.primary].join("|"))
    .join("\n");

  useEffect(() => {
    itemsRef.current = items;
  });

  useEffect(() => {
    if (!registry) return;
    if (signature === "") registry.unregister(id);
    else registry.register(id, itemsRef);
  }, [registry, id, signature]);

  useEffect(() => {
    if (!registry) return;
    return () => registry.unregister(id);
  }, [registry, id]);

  return { registered: registry !== null, itemsRef };
}

function ActionButton({ item, size }: { item: PageActionItem; size: "sm" | "default" }) {
  const variant = item.primary ? "default" : "secondary";
  const href = item.disabled ? undefined : item.href;
  const content = item.iconOnly ? (
    item.icon
  ) : (
    <>
      {item.icon}
      {item.label}
    </>
  );
  const child = href ? <a href={href}>{content}</a> : content;
  const onClick = href ? undefined : item.onSelect;
  if (item.iconOnly) {
    return (
      <IconButton
        label={item.label}
        variant={variant}
        size={size === "sm" ? "icon-sm" : "icon"}
        disabled={item.disabled}
        onClick={onClick}
        asChild={href !== undefined}
      >
        {child}
      </IconButton>
    );
  }
  return (
    <Button
      type={href ? undefined : "button"}
      variant={variant}
      size={size}
      disabled={item.disabled}
      onClick={onClick}
      asChild={href !== undefined}
    >
      {child}
    </Button>
  );
}

function ActionMenuItem({ item }: { item: PageActionItem }) {
  const variant = item.destructive ? "destructive" : undefined;
  return item.href && !item.disabled ? (
    <DropdownMenuItem variant={variant} asChild>
      <a href={item.href}>
        {item.icon}
        {item.label}
      </a>
    </DropdownMenuItem>
  ) : (
    <DropdownMenuItem variant={variant} disabled={item.disabled} onSelect={item.onSelect}>
      {item.icon}
      {item.label}
    </DropdownMenuItem>
  );
}

function ActionMenuItems({ items }: { items: PageActionItem[] }) {
  const regular = items.filter((item) => !item.destructive);
  const ordered = [
    ...regular.filter((item) => item.primary),
    ...regular.filter((item) => !item.primary),
  ];
  const destructive = items.filter((item) => item.destructive);
  return (
    <>
      {ordered.map((item) => (
        <ActionMenuItem key={item.label} item={item} />
      ))}
      {ordered.length > 0 && destructive.length > 0 ? <DropdownMenuSeparator /> : null}
      {destructive.map((item) => (
        <ActionMenuItem key={item.label} item={item} />
      ))}
    </>
  );
}

function sourceItems(sources: ActionsSources) {
  return [...sources.values()].flatMap((source) => source.current);
}

// Reads the sources when the menu opens, so each action runs its latest callback.
function SourcesMenuItems({ sources }: { sources: ActionsSources }) {
  return <ActionMenuItems items={sourceItems(sources)} />;
}

const FLOATING_BUTTON_CLASS = "size-14 shadow-floating";

/** One ink button at the bottom right of a phone: the page's one action itself, or a menu of all of them. */
export function FloatingPageActions({ sources }: { sources: ActionsSources }) {
  const container = usePortalContainer();
  const items = sourceItems(sources);
  const [firstItem] = items;
  if (!firstItem) return null;
  const href = firstItem.disabled ? undefined : firstItem.href;
  return (
    <Portal.Root container={container ?? undefined} asChild>
      <div
        data-slot="page-floating-actions"
        className={cn(
          "fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 sm:hidden",
          // Bulk actions take the bottom of the screen while rows are selected.
          "[body:has([data-slot=data-table-selection-bar])_&]:hidden",
        )}
      >
        {items.length === 1 && firstItem.icon ? (
          <IconButton
            label={firstItem.label}
            variant="default"
            size="icon-lg"
            disabled={firstItem.disabled}
            onClick={href ? undefined : () => sourceItems(sources)[0]?.onSelect?.()}
            asChild={href !== undefined}
            className={FLOATING_BUTTON_CLASS}
          >
            {href ? <a href={href}>{firstItem.icon}</a> : firstItem.icon}
          </IconButton>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton
                label="Actions"
                variant="default"
                size="icon-lg"
                className={FLOATING_BUTTON_CLASS}
              >
                <MoreHorizontal />
              </IconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end">
              <SourcesMenuItems sources={sources} />
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </Portal.Root>
  );
}

/**
 * A page's or a section's action buttons. On a wider screen they sit inline as pills, with
 * `overflow="always"` items in a "…" menu. On a phone they leave the layout for one floating ink
 * button at the bottom right, shared by every PageActions on the page: the action itself when there
 * is one, otherwise a menu of them all. Search, filters and selects stay where they are.
 */
export function PageActions({
  items,
  moreLabel = "More actions",
  size = "default",
  className,
}: PageActionsProps) {
  const { registered, itemsRef } = useFloatingRegistration(items);
  const ownSources = useMemo<ActionsSources>(() => new Map([["self", itemsRef]]), [itemsRef]);

  if (items.length === 0) return null;

  const inline = items.filter((item) => item.overflow !== "always");
  const overflow = items.filter((item) => item.overflow === "always");

  return (
    <div
      data-slot="page-actions"
      className={cn("hidden shrink-0 items-center gap-(--gap-sm) sm:flex", className)}
    >
      {inline.map((item) => (
        <ActionButton key={item.label} item={item} size={size} />
      ))}
      {overflow.length > 0 ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton label={moreLabel} size={size === "sm" ? "icon-sm" : "icon"}>
              <MoreHorizontal />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <ActionMenuItems items={overflow} />
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {registered ? null : <FloatingPageActions sources={ownSources} />}
    </div>
  );
}
