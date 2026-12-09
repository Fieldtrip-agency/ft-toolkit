import { fieldSurfaceClassName } from "../../src/internal/control-styles";
import { cn } from "../../src/lib/utils";

type ForcedState = "hover" | "focus-visible" | "data-[state=open]";

/** A state's classes, taken from the component's merged classes and forced on with `!`, so one canvas
 * shows every state and a story never drifts from the component. Tailwind never sees these names
 * written out, so `.storybook/preview.css` lists them in its `@source inline` line
 * (control-states.test.ts holds the two together). */
export function forcedStateClass(componentClassName: string, state: ForcedState) {
  const prefix = `${state}:`;
  const stateClassNames = componentClassName
    .split(/\s+/)
    .filter((name) => name.startsWith(prefix))
    .map((name) => name.slice(prefix.length));
  // Once every class is forced, an originally important class must still beat its plain rival, so it
  // goes last, where cn() keeps it.
  const important = stateClassNames.filter((name) => name.endsWith("!"));
  const plain = stateClassNames.filter((name) => !name.endsWith("!"));
  return cn([...plain, ...important].map((name) => `${name.replace(/!$/, "")}!`));
}

/** The kit's focus ring, forced on for a story. It must be important: Tailwind orders the bare
 * `focus-ring` before the controls' own `outline-none`, which would hide it. */
export const FOCUS_RING_CLASS = "focus-ring!";

export const CONTROL_STATES = ["default", "hover", "focus-visible", "disabled", "invalid"] as const;

export type ControlState = (typeof CONTROL_STATES)[number];

/** A control's props for one state: `surfaceClassName` is the surface it draws, the field's by default
 * and `controlSurfaceClassName` for a checkbox or radio. */
export function stateProps(state: ControlState, surfaceClassName = fieldSurfaceClassName) {
  return {
    className:
      state === "hover" || state === "focus-visible"
        ? forcedStateClass(surfaceClassName, state)
        : undefined,
    disabled: state === "disabled",
    "aria-invalid": state === "invalid" || undefined,
  };
}
