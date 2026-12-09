"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react"
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Button } from "./button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "./input-group"
import {
  type ControlSize,
  baseUiPanelMotionClassName,
  chipClassName,
  chipRemoveClassName,
  fieldSurfaceClassName,
  inkHoverClassName,
  listboxGroupClassName,
  listboxIndicatorClassName,
  listboxItemClassName,
  listboxLabelClassName,
  listboxPanelClassName,
  listboxPanelPaddingClassName,
  listboxSeparatorClassName,
} from "../internal/control-styles"
import { usePortalContainer } from "./portal-container"
import { selectTriggerClassName } from "./select"
import { Tooltip } from "./tooltip"

const VISIBLE_CHIP_LIMIT = 3

// The popup anchors to the whole input group (not the inner <input>), so it is as wide as the field.
const ComboboxAnchorContext = React.createContext<{
  inputAnchor: HTMLDivElement | null
  setInputAnchor: (element: HTMLDivElement | null) => void
} | null>(null)
const ComboboxInPopupContext = React.createContext(false)

function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>(
  props: ComboboxPrimitive.Root.Props<Value, Multiple, Item>
) {
  const [inputAnchor, setInputAnchor] = React.useState<HTMLDivElement | null>(null)
  const anchorContext = React.useMemo(() => ({ inputAnchor, setInputAnchor }), [inputAnchor])
  return (
    <ComboboxAnchorContext.Provider value={anchorContext}>
      <ComboboxPrimitive.Root {...props} />
    </ComboboxAnchorContext.Provider>
  )
}

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon
        data-slot="combobox-trigger-icon"
        className="pointer-events-none size-4 text-subtle-foreground"
      />
    </ComboboxPrimitive.Trigger>
  )
}

function ComboboxSelectTrigger({
  children,
  size = "default",
}: {
  children: React.ReactNode
  size?: ControlSize
}) {
  return (
    <ComboboxTrigger
      render={
        <button
          type="button"
          data-size={size}
          className={selectTriggerClassName({ className: "w-full" })}
        />
      }
    >
      {children}
    </ComboboxTrigger>
  )
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <Tooltip content="Clear selection">
      <ComboboxPrimitive.Clear
        data-slot="combobox-clear"
        aria-label="Clear selection"
        render={<InputGroupButton variant="ghost" size="icon-xs" />}
        className={cn(className)}
        {...props}
      >
        <XIcon className="pointer-events-none" />
      </ComboboxPrimitive.Clear>
    </Tooltip>
  )
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  size,
  ...props
}: Omit<ComboboxPrimitive.Input.Props, "size"> & {
  showTrigger?: boolean
  showClear?: boolean
  size?: ControlSize
}) {
  const anchorContext = React.useContext(ComboboxAnchorContext)
  const isInPopup = React.useContext(ComboboxInPopupContext)
  return (
    <InputGroup
      ref={isInPopup ? undefined : anchorContext?.setInputAnchor}
      size={size}
      className={cn("w-auto", className)}
    >
      <ComboboxPrimitive.Input
        render={<InputGroupInput disabled={disabled} />}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          // Open, the field itself turns white with an ink edge; an ink disc on its chevron would say it twice.
          <Tooltip content="Show options">
            <InputGroupButton
              size="icon-xs"
              variant="ghost"
              asChild
              aria-label="Show options"
              data-slot="input-group-button"
              className="group-has-data-[slot=combobox-clear]/input-group:hidden data-popup-open:bg-transparent data-popup-open:[&_svg]:text-subtle-foreground"
              disabled={disabled}
            >
              <ComboboxTrigger />
            </InputGroupButton>
          </Tooltip>
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  )
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  >) {
  const portalContainer = usePortalContainer()
  const inputAnchor = React.useContext(ComboboxAnchorContext)?.inputAnchor

  return (
    <ComboboxPrimitive.Portal container={portalContainer ?? undefined}>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor ?? inputAnchor ?? undefined}
        className="isolate z-50"
      >
        <ComboboxInPopupContext.Provider value>
          <ComboboxPrimitive.Popup
            data-slot="combobox-content"
            data-chips={!!anchor}
            className={cn(
              listboxPanelClassName,
              baseUiPanelMotionClassName,
              "group/combobox-content relative max-h-96 outline-none w-(--anchor-width) max-w-(--available-width) min-w-(--anchor-width) origin-(--transform-origin) overflow-hidden *:data-[slot=input-group]:m-1.5 *:data-[slot=input-group]:h-9 *:data-[slot=input-group]:rounded-full *:data-[slot=input-group]:mb-0",
              className
            )}
            {...props}
          />
        </ComboboxInPopupContext.Provider>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn(
        listboxPanelPaddingClassName,
        "max-h-[min(calc(--spacing(96)---spacing(10.5)),calc(var(--available-height)---spacing(10.5)))] scroll-py-1.5 overflow-y-auto overscroll-contain data-empty:hidden",
        className
      )}
      {...props}
    />
  )
}

function ComboboxItem({
  className,
  children,
  ...props
}: ComboboxPrimitive.Item.Props) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={cn(
        listboxItemClassName,
        "pr-10 data-highlighted:bg-hover data-highlighted:text-foreground",
        className
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        data-slot="combobox-item-indicator"
        render={
          <span className={listboxIndicatorClassName} />
        }
      >
        <CheckIcon className="pointer-events-none size-4 pointer-coarse:size-5" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      className={cn(listboxGroupClassName, className)}
      {...props}
    />
  )
}

function ComboboxLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn(
        listboxLabelClassName,
        "pointer-coarse:text-sm",
        className
      )}
      {...props}
    />
  )
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return (
    <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
  )
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "flex w-full justify-center px-3 py-6 text-center text-sm text-muted-foreground empty:hidden",
        className
      )}
      {...props}
    />
  )
}

function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn(listboxSeparatorClassName, className)}
      {...props}
    />
  )
}

function ComboboxChips({
  className,
  size = "default",
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> &
  ComboboxPrimitive.Chips.Props & { size?: ControlSize }) {
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      data-size={size}
      className={cn(
        fieldSurfaceClassName,
        "flex min-h-control-default rounded-xl data-[size=sm]:min-h-control-sm data-[size=sm]:py-px flex-wrap items-center gap-1 px-4 py-0.5 text-sm has-data-[slot=combobox-chip]:pl-0.5",
        "has-[input:focus-visible]:focus-field has-[input[aria-expanded=true]]:focus-field",
        "has-aria-invalid:not-has-[input:focus-visible]:not-has-[input[aria-expanded=true]]:field-invalid",
        // The chips take the fill around the field, which the field's own fill always differs from: white on the
        // grey field, grey on a grey group's white field; the chip grey once the field turns white.
        "[--chip:var(--surface)] has-[input:focus-visible]:[--chip:var(--color-chip)] has-[input[aria-expanded=true]]:[--chip:var(--color-chip)]",
        className
      )}
      {...props}
    />
  )
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  showRemove?: boolean
}) {
  const removeLabel = typeof children === "string" ? `Remove ${children}` : "Remove"
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={cn(
        chipClassName,
        "h-7 w-fit justify-center gap-0.5 px-3 text-sm has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[slot=combobox-chip-remove]:pr-0.5",
        className
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <Tooltip content={removeLabel}>
          <ComboboxPrimitive.ChipRemove
            render={<Button variant="ghost" size="icon-xs" />}
            aria-label={removeLabel}
            className={cn("size-6", chipRemoveClassName, inkHoverClassName)}
            data-slot="combobox-chip-remove"
          >
            <XIcon className="pointer-events-none" />
          </ComboboxPrimitive.ChipRemove>
        </Tooltip>
      )}
    </ComboboxPrimitive.Chip>
  )
}

function ComboboxChipsInput({
  className,
  children,
  ...props
}: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={cn("h-7 min-w-16 flex-1 bg-transparent outline-none placeholder:text-muted-foreground", className)}
      {...props}
    />
  )
}

function ComboboxLimitedValue({
  values,
  limit = VISIBLE_CHIP_LIMIT,
}: {
  values: string[]
  limit?: number
}) {
  const visibleValues = values.slice(0, limit)
  const hiddenCount = values.length - visibleValues.length

  return (
    <ComboboxValue>
      {visibleValues.map((value) => (
        <ComboboxChip key={value}>{value}</ComboboxChip>
      ))}
      {hiddenCount > 0 && <ComboboxChip showRemove={false}>+{hiddenCount}</ComboboxChip>}
    </ComboboxValue>
  )
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null)
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxLimitedValue,
  ComboboxSelectTrigger,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
}
