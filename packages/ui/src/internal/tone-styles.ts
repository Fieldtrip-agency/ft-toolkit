// A toned surface takes its tint, text, dot and solid fill from one colour, `--tone`, through the
// tone colours in theme.css, so they stay one hue family whatever an app's token overrides swap in.
export const toneTextClassName = "text-tone-ink";

export const toneTintClassName = "bg-tone-tint";

export const toneSolidClassName = "bg-tone-solid text-background";

// The tint cap is inherited like --tone, so every tone sets its own: a success badge inside a warning
// alert keeps :root's cap (theme.test.ts holds the two equal) instead of warning's.
export const sharedTintCapClassName = "[--tone-tint-chroma-max:0.035]";

export const toneColorClassName = {
  success: `[--tone:var(--color-success)] ${sharedTintCapClassName}`,
  // At the shared 0.035 cap a yellow tint reads as beige, so warning's tint takes the tile's cap, the
  // most colour every hue holds without drifting.
  warning: "[--tone:var(--color-warning)] [--tone-tint-chroma-max:var(--tone-tile-chroma-max)]",
  info: `[--tone:var(--color-info)] ${sharedTintCapClassName}`,
  destructive: `[--tone:var(--color-destructive)] ${sharedTintCapClassName}`,
  neutral: `[--tone:var(--color-neutral)] ${sharedTintCapClassName}`,
  brand: `[--tone:var(--color-brand)] ${sharedTintCapClassName}`,
} as const;
