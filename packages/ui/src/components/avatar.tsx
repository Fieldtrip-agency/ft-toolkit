"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Avatar as AvatarPrimitive } from "radix-ui";
import type * as React from "react";

import { cn } from "../lib/utils";

const avatarVariants = cva("relative flex shrink-0 overflow-hidden rounded-full", {
  variants: {
    size: {
      xs: "size-6 text-sm",
      sm: "size-6.5 text-sm",
      md: "size-8 text-sm",
      lg: "size-10 text-sm",
      xl: "size-14 text-lead",
    },
  },
  defaultVariants: { size: "md" },
});

function Avatar({
  className,
  size = "md",
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & VariantProps<typeof avatarVariants>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(avatarVariants({ size }), className)}
      {...props}
    />
  );
}

function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square h-full w-full object-cover", className)}
      {...props}
    />
  );
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        // A foreground tint, not bg-muted: muted is as light as a selected row, where the initials' disc vanished.
        // In a stack the discs overlap, so there the tint is mixed into the surface behind and the avatar under
        // it no longer shows through; the group's ring cuts each disc out of that surface.
        "flex size-full items-center justify-center rounded-full bg-foreground/8 font-medium text-muted-foreground",
        "in-data-[slot=avatar-group]:bg-[color-mix(in_oklab,var(--foreground)_8%,var(--surface))]",
        className,
      )}
      {...props}
    />
  );
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-1 has-data-[size=lg]:-space-x-1.5 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-surface",
        // The next disc and its ring cover this one's end, so initials centre in what stays visible.
        "*:not-last:**:data-[slot=avatar-fallback]:pe-1.5 has-data-[size=sm]:*:not-last:**:data-[slot=avatar-fallback]:pe-1 has-data-[size=xs]:*:not-last:**:data-[slot=avatar-fallback]:pe-1",
        className,
      )}
      {...props}
    />
  );
}

function AvatarGroupCount({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--foreground)_8%,var(--surface))] text-sm font-medium text-muted-foreground tabular-nums ring-2 ring-surface group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6.5 group-has-data-[size=xs]/avatar-group:size-6 [&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3 group-has-data-[size=xs]/avatar-group:[&>svg]:size-3",
        className,
      )}
      {...props}
    />
  );
}

export { Avatar, AvatarImage, AvatarFallback, AvatarGroup, AvatarGroupCount, avatarVariants };
