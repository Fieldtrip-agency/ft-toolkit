// A toned surface reads its family from variables set on the element: `--tone` the base, `--tone-light`
// the tint, `--tone-pill` a pill's fill with its hover step, `--tone-dot` a pill's dot and `--tone-on`
// the text on the base. Every family sets all six, so a badge inside a tinted card never inherits the
// card's. Written out literally: Tailwind must see every class.
export const FIELDTRIP_COLORS = [
  "orange",
  "amber",
  "peach",
  "rust",
  "tan",
  "brown",
  "maroon",
  "pink",
  "magenta",
  "mauve",
  "yellow",
  "olive",
  "olive-deep",
  "green",
  "green-mid",
  "green-deep",
  "sage",
  "cyan",
  "blue",
  "indigo",
  "taupe",
] as const;

export type FieldtripColor = (typeof FIELDTRIP_COLORS)[number];

// A pill is the family's light tint, or its base where the light sinks into cream (peach, yellow and
// blue hold only 1.06 there); a base pill takes an ink dot, since its own base would vanish on it.
export const familyClassName: Record<FieldtripColor, string> = {
  orange:
    "[--tone:var(--color-fieldtrip-orange)] [--tone-light:var(--color-fieldtrip-orange-light)] [--tone-pill:var(--color-fieldtrip-orange-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-orange-light)_78%,var(--color-fieldtrip-orange))] [--tone-dot:var(--color-fieldtrip-orange)] [--tone-on:var(--color-fieldtrip-on-orange)]",
  amber:
    "[--tone:var(--color-fieldtrip-amber)] [--tone-light:var(--color-fieldtrip-amber-light)] [--tone-pill:var(--color-fieldtrip-amber-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-amber-light)_78%,var(--color-fieldtrip-amber))] [--tone-dot:var(--color-fieldtrip-amber)] [--tone-on:var(--color-fieldtrip-on-amber)]",
  peach:
    "[--tone:var(--color-fieldtrip-peach)] [--tone-light:var(--color-fieldtrip-peach-light)] [--tone-pill:var(--color-fieldtrip-peach)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-peach)_88%,var(--color-foreground))] [--tone-dot:var(--color-foreground)] [--tone-on:var(--color-fieldtrip-on-peach)]",
  rust: "[--tone:var(--color-fieldtrip-rust)] [--tone-light:var(--color-fieldtrip-rust-light)] [--tone-pill:var(--color-fieldtrip-rust-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-rust-light)_78%,var(--color-fieldtrip-rust))] [--tone-dot:var(--color-fieldtrip-rust)] [--tone-on:var(--color-fieldtrip-on-rust)]",
  tan: "[--tone:var(--color-fieldtrip-tan)] [--tone-light:var(--color-fieldtrip-tan-light)] [--tone-pill:var(--color-fieldtrip-tan-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-tan-light)_78%,var(--color-fieldtrip-tan))] [--tone-dot:var(--color-fieldtrip-tan)] [--tone-on:var(--color-fieldtrip-on-tan)]",
  brown:
    "[--tone:var(--color-fieldtrip-brown)] [--tone-light:var(--color-fieldtrip-brown-light)] [--tone-pill:var(--color-fieldtrip-brown-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-brown-light)_78%,var(--color-fieldtrip-brown))] [--tone-dot:var(--color-fieldtrip-brown)] [--tone-on:var(--color-fieldtrip-on-brown)]",
  maroon:
    "[--tone:var(--color-fieldtrip-maroon)] [--tone-light:var(--color-fieldtrip-maroon-light)] [--tone-pill:var(--color-fieldtrip-maroon-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-maroon-light)_78%,var(--color-fieldtrip-maroon))] [--tone-dot:var(--color-fieldtrip-maroon)] [--tone-on:var(--color-fieldtrip-on-maroon)]",
  pink: "[--tone:var(--color-fieldtrip-pink)] [--tone-light:var(--color-fieldtrip-pink-light)] [--tone-pill:var(--color-fieldtrip-pink-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-pink-light)_78%,var(--color-fieldtrip-pink))] [--tone-dot:var(--color-fieldtrip-pink)] [--tone-on:var(--color-fieldtrip-on-pink)]",
  magenta:
    "[--tone:var(--color-fieldtrip-magenta)] [--tone-light:var(--color-fieldtrip-magenta-light)] [--tone-pill:var(--color-fieldtrip-magenta-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-magenta-light)_78%,var(--color-fieldtrip-magenta))] [--tone-dot:var(--color-fieldtrip-magenta)] [--tone-on:var(--color-fieldtrip-on-magenta)]",
  mauve:
    "[--tone:var(--color-fieldtrip-mauve)] [--tone-light:var(--color-fieldtrip-mauve-light)] [--tone-pill:var(--color-fieldtrip-mauve-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-mauve-light)_78%,var(--color-fieldtrip-mauve))] [--tone-dot:var(--color-fieldtrip-mauve)] [--tone-on:var(--color-fieldtrip-on-mauve)]",
  yellow:
    "[--tone:var(--color-fieldtrip-yellow)] [--tone-light:var(--color-fieldtrip-yellow-light)] [--tone-pill:var(--color-fieldtrip-yellow)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-yellow)_88%,var(--color-foreground))] [--tone-dot:var(--color-foreground)] [--tone-on:var(--color-fieldtrip-on-yellow)]",
  olive:
    "[--tone:var(--color-fieldtrip-olive)] [--tone-light:var(--color-fieldtrip-olive-light)] [--tone-pill:var(--color-fieldtrip-olive-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-olive-light)_78%,var(--color-fieldtrip-olive))] [--tone-dot:var(--color-fieldtrip-olive)] [--tone-on:var(--color-fieldtrip-on-olive)]",
  "olive-deep":
    "[--tone:var(--color-fieldtrip-olive-deep)] [--tone-light:var(--color-fieldtrip-olive-deep-light)] [--tone-pill:var(--color-fieldtrip-olive-deep-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-olive-deep-light)_78%,var(--color-fieldtrip-olive-deep))] [--tone-dot:var(--color-fieldtrip-olive-deep)] [--tone-on:var(--color-fieldtrip-on-olive-deep)]",
  green:
    "[--tone:var(--color-fieldtrip-green)] [--tone-light:var(--color-fieldtrip-green-light)] [--tone-pill:var(--color-fieldtrip-green-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-green-light)_78%,var(--color-fieldtrip-green))] [--tone-dot:var(--color-fieldtrip-green)] [--tone-on:var(--color-fieldtrip-on-green)]",
  "green-mid":
    "[--tone:var(--color-fieldtrip-green-mid)] [--tone-light:var(--color-fieldtrip-green-mid-light)] [--tone-pill:var(--color-fieldtrip-green-mid-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-green-mid-light)_78%,var(--color-fieldtrip-green-mid))] [--tone-dot:var(--color-fieldtrip-green-mid)] [--tone-on:var(--color-fieldtrip-on-green-mid)]",
  "green-deep":
    "[--tone:var(--color-fieldtrip-green-deep)] [--tone-light:var(--color-fieldtrip-green-deep-light)] [--tone-pill:var(--color-fieldtrip-green-deep-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-green-deep-light)_78%,var(--color-fieldtrip-green-deep))] [--tone-dot:var(--color-fieldtrip-green-deep)] [--tone-on:var(--color-fieldtrip-on-green-deep)]",
  sage: "[--tone:var(--color-fieldtrip-sage)] [--tone-light:var(--color-fieldtrip-sage-light)] [--tone-pill:var(--color-fieldtrip-sage-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-sage-light)_78%,var(--color-fieldtrip-sage))] [--tone-dot:var(--color-fieldtrip-sage)] [--tone-on:var(--color-fieldtrip-on-sage)]",
  cyan: "[--tone:var(--color-fieldtrip-cyan)] [--tone-light:var(--color-fieldtrip-cyan-light)] [--tone-pill:var(--color-fieldtrip-cyan-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-cyan-light)_78%,var(--color-fieldtrip-cyan))] [--tone-dot:var(--color-fieldtrip-cyan)] [--tone-on:var(--color-fieldtrip-on-cyan)]",
  blue: "[--tone:var(--color-fieldtrip-blue)] [--tone-light:var(--color-fieldtrip-blue-light)] [--tone-pill:var(--color-fieldtrip-blue)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-blue)_88%,var(--color-foreground))] [--tone-dot:var(--color-foreground)] [--tone-on:var(--color-fieldtrip-on-blue)]",
  indigo:
    "[--tone:var(--color-fieldtrip-indigo)] [--tone-light:var(--color-fieldtrip-indigo-light)] [--tone-pill:var(--color-fieldtrip-indigo-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-indigo-light)_78%,var(--color-fieldtrip-indigo))] [--tone-dot:var(--color-fieldtrip-indigo)] [--tone-on:var(--color-fieldtrip-on-indigo)]",
  taupe:
    "[--tone:var(--color-fieldtrip-taupe)] [--tone-light:var(--color-fieldtrip-taupe-light)] [--tone-pill:var(--color-fieldtrip-taupe-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-fieldtrip-taupe-light)_78%,var(--color-fieldtrip-taupe))] [--tone-dot:var(--color-fieldtrip-taupe)] [--tone-on:var(--color-fieldtrip-on-taupe)]",
};

// Orange and olive hold neither white nor ink at 4.5:1 for 14px text, so they have no solid pill.
const FAMILIES_WITHOUT_SOLID: ReadonlySet<FieldtripColor> = new Set(["orange", "olive"]);

export const hasSolid = (color: FieldtripColor) => !FAMILIES_WITHOUT_SOLID.has(color);

export const toneLightClassName = "bg-tone-light";

export const tonePillClassName = "bg-tone-pill text-foreground";

export const tonePillHoverClassName = "bg-tone-pill-hover";

export const toneSolidClassName = "bg-tone text-tone-on";

export const toneDotClassName = "bg-tone-dot";

export const toneColorClassName = {
  success: familyClassName.green,
  warning: familyClassName.yellow,
  info: familyClassName.cyan,
  brand: familyClassName.orange,
  // The brand has no red: destructive is the kit's own, with a light tint to match.
  destructive:
    "[--tone:var(--color-destructive)] [--tone-light:var(--color-destructive-light)] [--tone-pill:var(--color-destructive-light)] [--tone-pill-hover:color-mix(in_oklab,var(--color-destructive-light)_78%,var(--color-destructive))] [--tone-dot:var(--color-destructive)] [--tone-on:var(--color-primary-foreground)]",
  neutral:
    "[--tone:var(--color-neutral)] [--tone-light:var(--color-chip)] [--tone-pill:var(--color-chip)] [--tone-pill-hover:color-mix(in_oklab,var(--color-chip)_78%,var(--color-neutral))] [--tone-dot:var(--color-neutral)] [--tone-on:var(--color-foreground)]",
} as const;

export type Tone = keyof typeof toneColorClassName;
