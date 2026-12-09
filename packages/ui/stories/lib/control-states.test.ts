import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buttonVariants } from "../../src/components/button";
import { selectTriggerClassName } from "../../src/components/select";
import {
  controlSurfaceClassName,
  fieldSurfaceClassName,
  inkHoverClassName,
} from "../../src/internal/control-styles";
import { cn } from "../../src/lib/utils";
import { forcedStateClass } from "./control-states";

const PREVIEW_CSS = readFileSync(join(import.meta.dirname, "../../.storybook/preview.css"), "utf8");
const BUTTON_VARIANTS = [
  "default",
  "destructive",
  "outline",
  "secondary",
  "ghost",
  "link",
  "dots",
] as const;
const STATES = ["hover", "focus-visible"] as const;

const inlineSourceNames = new Set(
  (PREVIEW_CSS.match(/@source inline\("([^"]*)"\)/)?.[1] ?? "").split(/\s+/).filter(Boolean),
);

const surfaces = [
  ...BUTTON_VARIANTS.flatMap((variant) => [
    cn(buttonVariants({ variant })),
    cn(buttonVariants({ variant, size: "icon" }), inkHoverClassName),
  ]),
  fieldSurfaceClassName,
  controlSurfaceClassName,
  inkHoverClassName,
  selectTriggerClassName({ variant: "default" }),
  selectTriggerClassName({ variant: "ghost" }),
  selectTriggerClassName({ variant: "badge", tone: "success" }),
];

describe("forcedStateClass", () => {
  it("forces a state's classes on with !, keeping an important class over its plain rival", () => {
    expect(forcedStateClass("hover:bg-accent focus-visible:focus-ring", "hover")).toBe(
      "bg-accent!",
    );
    expect(forcedStateClass("hover:bg-primary/90! hover:bg-primary", "hover")).toBe(
      "bg-primary/90!",
    );
  });

  it("is listed in preview.css's @source inline line for every Button, IconButton, field and toggle state, so Tailwind emits it", () => {
    const derived = new Set(
      surfaces.flatMap((surface) =>
        STATES.flatMap((state) => forcedStateClass(surface, state).split(" ").filter(Boolean)),
      ),
    );

    expect([...derived].filter((name) => !inlineSourceNames.has(name))).toEqual([]);
  });
});
