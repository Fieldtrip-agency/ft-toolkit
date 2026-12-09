"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../lib/utils"
import { Button } from "./button"
import {
  type ControlSize,
  controlHeightClassName,
  fieldRadiusClassName,
  fieldSurfaceClassName,
  inkHoverClassName,
  inputTextClassName,
  textareaTextClassName,
} from "../internal/control-styles"

function InputGroup({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: ControlSize }) {
  return (
    <div
      data-slot="input-group"
      data-size={size}
      role="group"
      className={cn(
        fieldSurfaceClassName,
        "group/input-group relative flex w-full items-center",
        "has-[[data-slot=input-group-control]:disabled]:pointer-events-none has-[[data-slot=input-group-control]:disabled]:opacity-50",
        fieldRadiusClassName,
        controlHeightClassName[size],
        "min-w-0 has-[>textarea]:h-auto has-[>textarea]:rounded-xl",
        "has-[>[data-align=inline-start]]:[&>input]:pl-2.5",
        "has-[>[data-align=inline-end]]:[&>input]:pr-2.5",
        "has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:rounded-xl has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:[&>input]:pb-3",
        "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:rounded-xl has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3",
        "has-[[data-slot=input-group-control]:focus-visible]:focus-field has-[[data-slot=input-group-control][aria-expanded=true]]:focus-field",
        "has-[[data-slot][aria-invalid=true]]:not-has-[[data-slot=input-group-control]:focus-visible]:not-has-[[data-slot=input-group-control][aria-expanded=true]]:field-invalid",
        "has-[[data-slot=input-group-control]:read-only:not(:disabled):not(:focus-visible):not([aria-expanded=true])]:hover:shadow-none",
        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm text-muted-foreground select-none group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-sm [&>svg:not([class*='size-'])]:size-4 [&>svg:not([class*='text-'])]:text-subtle-foreground",
  {
    variants: {
      align: {
        "inline-start":
          "order-first pl-3.5 has-[>button]:-ml-1 has-[>kbd]:-ml-1.5",
        "inline-end":
          "order-last pr-3.5 has-[>button]:-mr-1 has-[>kbd]:-mr-1.5",
        "block-start":
          "order-first w-full justify-start px-4 pt-3.5 group-has-[>input]/input-group:pt-3 [.border-b]:pb-3.5",
        "block-end":
          "order-last w-full justify-start px-4 pb-3.5 group-has-[>input]/input-group:pb-3 [.border-t]:pt-3.5",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return
        }
        e.currentTarget.parentElement?.querySelector("input")?.focus()
      }}
      {...props}
    />
  )
}

const inputGroupButtonVariants = cva(
  "flex items-center gap-2 text-sm shadow-none focus-visible:focus-ring-inset",
  {
    variants: {
      size: {
        xs: "h-7 gap-1 px-2.5 text-sm has-[>svg]:px-2.5 [&>svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 gap-1.5 px-3 has-[>svg]:px-3",
        "icon-xs": cn("size-7 p-0 has-[>svg]:p-0 [&>svg:not([class*='size-'])]:size-3.5", inkHoverClassName),
        "icon-sm": cn("size-8 p-0 has-[>svg]:p-0", inkHoverClassName),
      },
    },
    defaultVariants: {
      size: "xs",
    },
  }
)

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> &
  VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-sm text-muted-foreground [&_svg:not([class*='text-'])]:text-subtle-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "size">) {
  return (
    <input
      data-slot="input-group-control"
      className={cn(
        inputTextClassName,
        "h-full flex-1 bg-transparent outline-none disabled:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="input-group-control"
      className={cn(
        textareaTextClassName,
        "flex-1 bg-transparent py-3 outline-none disabled:opacity-100",
        className
      )}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
}
