// A .ts file under components is outside the package's `./components/*` (.tsx) export: these
// strings are shared by the form controls without becoming public API.

/** `default` (44px) for forms and the page toolbar; `sm` (36px) for a compact row inside a card or panel. */
export type ControlSize = "sm" | "default";

/** One height scale for every single-line control, so mixed rows line up: the --spacing-control-* tokens in theme.css. */
export const controlHeightClassName = {
  xs: "h-control-xs",
  sm: "h-control-sm",
  md: "h-control-md",
  default: "h-control-default",
  lg: "h-control-lg",
} as const;

export const controlSquareClassName = {
  "2xs": "size-7",
  xs: "size-control-xs",
  sm: "size-control-sm",
  md: "size-control-md",
  default: "size-control-default",
  lg: "size-control-lg",
} as const;

/** The same scale for controls that read their size from `data-size`. */
export const controlHeightBySizeAttributeClassName =
  "data-[size=sm]:h-control-sm data-[size=default]:h-control-default";

/** Single-line fields are pills, like the buttons beside them; a textarea, a block InputGroup and the wrapping ComboboxChips field are rounded-xl instead. */
export const fieldRadiusClassName = "rounded-full";

/** Checkbox and radio keep an edge; text fields and triggers are filled (`fieldSurfaceClassName`). */
export const controlSurfaceClassName = [
  "border border-input bg-card outline-none",
  "transition-[color,background-color,border-color,box-shadow] duration-(--duration-fast) ease-out-expo",
  "hover:border-subtle-foreground",
  "focus-visible:focus-ring",
  "aria-invalid:border-destructive aria-invalid:hover:border-destructive-foreground",
].join(" ");

// `aria-*` variants sort after `focus-visible` and `data-*`, so an ungated invalid edge would win over
// the focus edge and focus on the field a user is sent back to would barely show.
export const fieldSurfaceClassName = [
  "border-0 bg-control outline-none",
  "transition-[color,background-color,box-shadow] duration-(--duration-fast) ease-out-expo",
  "hover:control-edge",
  "focus-visible:focus-field data-[state=open]:focus-field aria-expanded:focus-field",
  "aria-invalid:not-focus-visible:not-data-[state=open]:not-aria-expanded:field-invalid",
].join(" ");

/** A read-only field keeps its value at full contrast on the field fill, without the hover edge an editable
 * one takes; `:read-only` also matches buttons and disabled fields, so only text fields use it. Gated
 * like the invalid edge: the rule sorts after `focus-field` and would grey a focused or open field. */
export const fieldReadOnlyClassName =
  "read-only:not-disabled:not-focus-visible:not-data-[state=open]:not-aria-expanded:hover:shadow-none";

/** The text of a single-line field, without its surface: an InputGroup's inner input takes the group's. */
export const inputTextClassName =
  "w-full min-w-0 px-4 text-base data-[size=sm]:px-3.5 md:text-sm selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

/** The text of a textarea, without its surface, for the same reason. */
export const textareaTextClassName =
  "flex field-sizing-content min-h-20 w-full resize-none px-4 py-2.5 text-base md:text-sm placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50";

/** Round icon-only buttons fill with ink on hover and while their menu is open; a logo button draws
 * an edge instead. The svg rule turns an icon white even when an app coloured it, so it never sits grey on ink. */
export const inkHoverClassName = [
  "hover:bg-primary hover:text-primary-foreground hover:[&_svg]:text-primary-foreground",
  "data-[state=open]:bg-primary data-[state=open]:text-primary-foreground data-[state=open]:[&_svg]:text-primary-foreground",
  "data-popup-open:bg-primary data-popup-open:text-primary-foreground data-popup-open:[&_svg]:text-primary-foreground",
  "has-[>img]:hover:bg-control has-[>img]:hover:control-edge has-[>img]:hover:text-current",
].join(" ");

/** Grows a small toggle's pointer target to at least 32px without moving the layout. */
export const toggleHitAreaClassName = "relative after:absolute after:-inset-x-3 after:-inset-y-2";

/** Inside a choice card, the card draws the focus ring; the control's own ring would double it. */
export const choiceCardControlClassName =
  "in-[[data-slot=field-label]:has(>[data-slot=field])]:focus-visible:outline-none";

/** A picked-value pill (Chip, ComboboxChip): one look, the height comes from the caller. */
export const chipClassName =
  "inline-flex min-w-0 shrink-0 items-center rounded-full bg-pill font-medium whitespace-nowrap text-foreground";

export const chipRemoveClassName = "text-muted-foreground";

export const listboxPanelClassName =
  "rounded-lg bg-popover text-popover-foreground shadow-elevated";

// Panel rounded-lg (18px) with p-1.5 (6px) leaves 12px for the items, so they are rounded-md.
export const listboxPanelPaddingClassName = "flex flex-col p-1.5";

// A group is one child of the panel's flex column, so its rows would lose the 2px between them.
export const listboxGroupClassName = "flex flex-col";

export const listboxItemClassName = [
  "relative flex min-h-control-sm w-full cursor-default items-center gap-2.5 rounded-md px-3 py-1.5 text-sm font-medium outline-hidden select-none focus-visible:focus-ring-inset data-[state=checked]:font-semibold aria-selected:font-semibold",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
].join(" ");

export const listboxIndicatorClassName =
  "pointer-events-none absolute right-3 flex size-4 items-center justify-center text-foreground";

export const listboxLabelClassName = "px-3 pt-2 pb-1 text-sm text-subtle-foreground";

export const listboxSeparatorClassName = "pointer-events-none my-1.5 h-px shrink-0 bg-border";

const panelSlide =
  "data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1";

export const radixPanelMotionClassName = [
  "duration-(--duration-base) ease-out-expo",
  "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-97",
  "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-97 data-[state=closed]:duration-(--duration-fast)",
  panelSlide,
].join(" ");

export const baseUiPanelMotionClassName = [
  "duration-(--duration-base) ease-out-expo",
  "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-97",
  "data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-97 data-closed:duration-(--duration-fast)",
  panelSlide,
].join(" ");
