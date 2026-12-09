import * as React from "react"

import { cn } from "../lib/utils"
import {
  type ControlSize,
  controlHeightBySizeAttributeClassName,
  fieldRadiusClassName,
  fieldReadOnlyClassName,
  fieldSurfaceClassName,
  inputTextClassName,
} from "../internal/control-styles"

// `size` replaces the native character-width attribute: width comes from CSS here, and a shared
// sm/default scale keeps an input level with Select and Button in the same row.
function Input({
  className,
  type,
  size = "default",
  ...props
}: Omit<React.ComponentProps<"input">, "size"> & { size?: ControlSize }) {
  return (
    <input
      type={type}
      data-slot="input"
      data-size={size}
      className={cn(
        fieldSurfaceClassName,
        fieldRadiusClassName,
        controlHeightBySizeAttributeClassName,
        fieldReadOnlyClassName,
        inputTextClassName,
        className
      )}
      {...props}
    />
  )
}

export { Input }
