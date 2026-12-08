import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge reads unknown text-*/shadow-* names as colours, so without these groups
// cn("text-table text-muted-foreground") drops the size. Without the surface group,
// cn("surface-muted", "surface-card") keeps both and the CSS order decides instead of the caller.
const twMerge = extendTailwindMerge<"surface">({
  extend: {
    theme: {
      ease: ["out-expo", "in-out-quart"],
      spacing: ["control-xs", "control-sm", "control-default", "control-lg"],
    },
    classGroups: {
      "font-size": [
        {
          text: [
            "3xs",
            "2xs",
            "table",
            "item",
            "heading",
            "lead",
            "stat-sm",
            "title",
            "title-sm",
            "stat",
            "display",
          ],
        },
      ],
      shadow: [{ shadow: ["hairline", "raised", "subtle", "elevated"] }],
      surface: ["surface-muted", "surface-card", "surface-highlight", "surface-tone"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
