import * as React from "react"

import { cn } from "../lib/utils"
import {
  fieldReadOnlyClassName,
  fieldSurfaceClassName,
  textareaTextClassName,
} from "../internal/control-styles"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        fieldSurfaceClassName,
        fieldReadOnlyClassName,
        textareaTextClassName,
        "rounded-xl",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
