// A toned surface takes its tint, text, dot and solid fill from one colour, `--tone`, through the
// tone colours in theme.css, so they stay one hue family whatever an app's token overrides swap in.
export const toneTextClassName = "text-tone-ink";

export const toneTintClassName = "bg-tone-tint";

export const toneSolidClassName = "bg-tone-solid text-background";

export const toneColorClassName = {
  success: "[--tone:var(--color-success)]",
  warning: "[--tone:var(--color-warning)]",
  info: "[--tone:var(--color-info)]",
  destructive: "[--tone:var(--color-destructive)]",
  neutral: "[--tone:var(--color-neutral)]",
  brand: "[--tone:var(--color-brand)]",
} as const;
