import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  FIELDTRIP_COLORS,
  type FieldtripColor,
  familyClassName,
  hasSolid,
  toneColorClassName,
} from "../src/internal/tone-styles";

const THEME = readFileSync(join(import.meta.dirname, "..", "theme.css"), "utf8");
const component = (name: string) =>
  readFileSync(join(import.meta.dirname, "..", "src", "components", `${name}.tsx`), "utf8");
const TONED_COMPONENT_NAMES = ["alert", "badge", "icon-button", "select"];

type Oklch = [number, number, number];
type Rgb = [number, number, number];

function block(header: string) {
  const start = THEME.indexOf(`${header} {`);
  return start < 0 ? "" : THEME.slice(start, THEME.indexOf("\n}", start));
}

// Status tones are written as hex and as `color-mix(in oklab, #hex P%, var(--token))`; both resolve
// to oklch here so every check below reads one shape.
function tokens() {
  const root = block(":root");
  const resolved: Record<string, Oklch> = Object.fromEntries(
    [...root.matchAll(/--([a-z-]+):\s*oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/g)].map(
      ([, name, lightness, chroma, hue]) => [
        name,
        [Number(lightness), Number(chroma), Number(hue)],
      ],
    ),
  );
  for (const [, name, hex] of root.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6});/gi)) {
    resolved[name ?? ""] = oklchOf(fromHex(hex ?? ""));
  }
  for (const [, name, hex, percent, other] of root.matchAll(
    /--([a-z-]+):\s*color-mix\(in oklab, (#[0-9a-f]{6}) (\d+)%, var\(--([a-z-]+)\)\)/gi,
  )) {
    const weight = Number(percent) / 100;
    const first = oklabOf(fromHex(hex ?? ""));
    const second = toOklab(resolved[other ?? ""] ?? [0, 0, 0]);
    const mixed = first.map(
      (value, index) => value * weight + (second[index] ?? 0) * (1 - weight),
    ) as Oklab;
    resolved[name ?? ""] = [mixed[0], Math.hypot(mixed[1], mixed[2]), hueOf(mixed)];
  }
  // An alias (--accent: var(--muted)) takes its target's value; two passes resolve an alias of an alias.
  const aliases = [...root.matchAll(/--([a-z-]+):\s*var\(--([a-z-]+)\);/g)];
  for (const [, name, target] of [...aliases, ...aliases]) {
    const value = resolved[target ?? ""];
    if (value) resolved[name ?? ""] = value;
  }
  return resolved;
}

type Oklab = [number, number, number];

const toOklab = ([lightness, chroma, hue]: Oklch): Oklab => [
  lightness,
  chroma * Math.cos((hue * Math.PI) / 180),
  chroma * Math.sin((hue * Math.PI) / 180),
];

function oklabOf([red, green, blue]: Rgb): Oklab {
  const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
  const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
  const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

const linearRgb = (color: Oklch): Rgb => rgbOf(toOklab(color));

function rgbOf([lightness, a, b]: Oklab): Rgb {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const channel = (value: number) => Math.min(Math.max(value, 0), 1);
  const red = channel(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
  const green = channel(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
  const blue = channel(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
  return [red, green, blue];
}

const decode = (value: number) =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;

function ratio(foreground: Rgb, background: Rgb) {
  const luminance = ([red, green, blue]: Rgb) => 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  const [high, low] = [luminance(foreground), luminance(background)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

const contrast = (foreground: Oklch, background: Oklch) =>
  ratio(linearRgb(foreground), linearRgb(background));

const fromHex = (hex: string): Rgb =>
  [1, 3, 5].map((start) => decode(Number.parseInt(hex.slice(start, start + 2), 16) / 255)) as Rgb;

const STATUS_TONES = ["info", "success", "warning", "destructive"] as const;
const NEUTRAL_SURFACES = [
  "card",
  "background",
  "sidebar",
  "muted",
  "accent",
  "chip",
  "sidebar-accent",
] as const;
const STATUS_TEXT = [
  "success-foreground",
  "warning-foreground",
  "info-foreground",
  "destructive-foreground",
] as const;

const hueOf = ([, a, b]: Oklab) => ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
const hueDistance = (first: number, second: number) =>
  Math.min(Math.abs(first - second), 360 - Math.abs(first - second));

const oklchOf = (color: Rgb): Oklch => {
  const lab = oklabOf(color);
  return [lab[0], Math.hypot(lab[1], lab[2]), hueOf(lab)];
};

const INK = "#191910";
const WHITE = "#ffffff";
// The brand book's values ("Fieldtrip - Brand" Figma, tokens.css): [base, light].
const BRAND_FAMILIES: Record<FieldtripColor, readonly [base: string, light: string]> = {
  orange: ["#ea4112", "#f6b3a0"],
  amber: ["#f48a03", "#fad09a"],
  peach: ["#ffc592", "#ffe8d3"],
  rust: ["#c1521f", "#e6baa5"],
  tan: ["#ad7b53", "#decaba"],
  brown: ["#43290f", "#b4a99f"],
  maroon: ["#680c28", "#c39ea9"],
  pink: ["#ff97ab", "#ffd5dd"],
  magenta: ["#ed63d3", "#f8c1ee"],
  mauve: ["#b398ad", "#e1d6de"],
  yellow: ["#f9d317", "#fdeda2"],
  olive: ["#8e8003", "#d2cc9a"],
  "olive-deep": ["#534b03", "#bab79a"],
  green: ["#46b832", "#b5e3ad"],
  "green-mid": ["#157428", "#a1c8a9"],
  "green-deep": ["#194a36", "#a3b7ae"],
  sage: ["#95b9ad", "#d5e3de"],
  cyan: ["#46bdf0", "#b5e5f9"],
  blue: ["#bccfef", "#e4ecf9"],
  indigo: ["#2b3592", "#aaaed4"],
  taupe: ["#cfc1b6", "#ece6e2"],
};
const BRAND_LADDER = {
  ink: INK,
  "grey-1": "#85857f",
  "grey-2": "#aaaaa4",
  "grey-3": "#e4e4df",
  "grey-4": "#f3f3ef",
  "grey-5": "#f7f7f3",
} as const;
const LADDER_STEPS: ReadonlySet<string> = new Set([...Object.values(BRAND_LADDER), WHITE]);

const palette = (): Record<string, string> =>
  Object.fromEntries(
    [...block("@theme static").matchAll(/--color-fieldtrip-([a-z0-9-]+):\s*(#[0-9a-f]{6});/gi)].map(
      ([, name, hex]) => [name ?? "", (hex ?? "").toLowerCase()],
    ),
  );

const toHex = (color: Oklch) =>
  `#${linearRgb(color)
    .map((channel) =>
      Math.round(
        (channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055) * 255,
      )
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

const mix = (first: Rgb, weight: number, second: Rgb): Rgb => {
  const [a, b] = [oklabOf(first), oklabOf(second)];
  return rgbOf(a.map((value, index) => value * weight + (b[index] ?? 0) * (1 - weight)) as Oklab);
};

// What tone-styles.ts renders for a family: the pill's fill and its hover step.
function pillOf(family: FieldtripColor) {
  const [base, light] = BRAND_FAMILIES[family].map(fromHex) as [Rgb, Rgb];
  const onBase = familyClassName[family].includes(`[--tone-pill:var(--color-fieldtrip-${family})]`);
  return onBase
    ? { fill: base, hover: mix(base, 0.88, fromHex(INK)) }
    : { fill: light, hover: mix(light, 0.78, base) };
}

describe("theme tokens", () => {
  it("keeps the sidebar a separate tone from the content", () => {
    const theme = tokens();
    expect(theme.sidebar).toBeDefined();
    expect(Math.abs(theme.sidebar[0] - theme.background[0])).toBeGreaterThanOrEqual(0.015);
  });

  it("keeps every text level readable (WCAG AA 4.5:1) on every neutral surface", () => {
    const theme = tokens();
    for (const text of ["foreground", "muted-foreground", "subtle-foreground"]) {
      for (const surface of NEUTRAL_SURFACES) {
        expect(
          contrast(theme[text], theme[surface]),
          `${text} on ${surface}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
    for (const surface of ["sidebar", "sidebar-accent"]) {
      expect(
        contrast(theme["sidebar-foreground"], theme[surface]),
        `sidebar-foreground on ${surface}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("carries the brand palette exactly", () => {
    const shipped = palette();
    expect(Object.keys(BRAND_FAMILIES)).toEqual([...FIELDTRIP_COLORS]);
    for (const [family, [base, light]] of Object.entries(BRAND_FAMILIES)) {
      expect(shipped[family], `${family} base`).toBe(base);
      expect(shipped[`${family}-light`], `${family} light`).toBe(light);
      expect([INK, WHITE], `${family} on-colour is ink or white`).toContain(
        shipped[`on-${family}`],
      );
    }
    for (const [step, hex] of Object.entries(BRAND_LADDER)) {
      expect(shipped[step], step).toBe(hex);
    }
    expect(Object.keys(shipped)).toHaveLength(21 * 3 + 6);
  });

  it("keeps every family's text and pills readable", () => {
    const shipped = palette();
    const ink = fromHex(INK);
    const surfaces = { white: fromHex(WHITE), cream: fromHex(BRAND_LADDER["grey-4"]) };
    for (const family of FIELDTRIP_COLORS) {
      const [base, light] = BRAND_FAMILIES[family].map(fromHex) as [Rgb, Rgb];
      const { fill, hover } = pillOf(family);
      expect(ratio(ink, light), `ink on ${family} light`).toBeGreaterThanOrEqual(4.5);
      expect(ratio(ink, fill), `ink on the ${family} pill`).toBeGreaterThanOrEqual(4.5);
      for (const [name, surface] of Object.entries(surfaces)) {
        expect(ratio(fill, surface), `${family} pill on ${name}`).toBeGreaterThanOrEqual(1.1);
      }
      expect(ratio(hover, fill), `${family} pill hover step`).toBeGreaterThanOrEqual(1.06);
      expect(ratio(ink, hover), `ink on the ${family} pill hover`).toBeGreaterThanOrEqual(4.5);
      if (hasSolid(family)) {
        expect(
          ratio(fromHex(shipped[`on-${family}`] ?? ""), base),
          `${family} on-colour on its base`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("refuses a solid only where neither ink nor white holds 4.5:1 on the base", () => {
    for (const family of FIELDTRIP_COLORS) {
      const base = fromHex(BRAND_FAMILIES[family][0]);
      const best = Math.max(ratio(fromHex(INK), base), ratio(fromHex(WHITE), base));
      expect(hasSolid(family), `${family} solid`).toBe(best >= 4.5);
    }
  });

  it("sets every tone variable on every family and status, so a nested tone never inherits its parent's", () => {
    const variables = ["tone", "tone-light", "tone-pill", "tone-pill-hover", "tone-dot", "tone-on"];
    const classes = { ...familyClassName, ...toneColorClassName };
    for (const [name, className] of Object.entries(classes)) {
      for (const variable of variables) {
        expect(className, `${name} sets --${variable}`).toContain(`[--${variable}:`);
      }
    }
  });

  it("maps the statuses to brand families: success green, warning yellow, info cyan, brand orange", () => {
    const theme = tokens();
    const families = {
      success: "green",
      warning: "yellow",
      info: "cyan",
      brand: "orange",
    } as const;
    for (const [tone, family] of Object.entries(families)) {
      expect(toneColorClassName[tone as keyof typeof families]).toBe(familyClassName[family]);
      expect(toHex(theme[tone]), `--${tone}`).toBe(BRAND_FAMILIES[family][0]);
    }
  });

  it("keeps ink readable on the destructive light and white on the destructive solid", () => {
    const theme = tokens();
    expect(contrast(theme.foreground, theme["destructive-light"])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme["primary-foreground"], theme.destructive)).toBeGreaterThanOrEqual(4.5);
    for (const surface of ["card", "muted"]) {
      expect(
        contrast(theme["destructive-light"], theme[surface]),
        `destructive pill on ${surface}`,
      ).toBeGreaterThanOrEqual(1.1);
    }
  });

  it("keeps every neutral fill and line on the brand ladder", () => {
    const theme = tokens();
    for (const token of [
      "background",
      "card",
      "popover",
      "muted",
      "secondary",
      "accent",
      "chip",
      "track",
      "sidebar",
      "sidebar-accent",
      "border",
      "sidebar-border",
      "input",
      "neutral",
    ]) {
      expect(LADDER_STEPS, `--${token} (${toHex(theme[token])})`).toContain(toHex(theme[token]));
    }
  });

  it("sets every text on a coloured fill in ink or the on-colour, never muted or subtle", () => {
    for (const utility of ["surface-tone", "surface-solid"]) {
      const body = block(`@utility ${utility}`);
      expect(body, `${utility} drops muted`).toMatch(
        /--muted-foreground:\s*var\(--(foreground|tone-on)/,
      );
      expect(body, `${utility} drops subtle`).toMatch(
        /--subtle-foreground:\s*var\(--(foreground|tone-on)/,
      );
    }
    expect(block("@utility surface-tone")).toMatch(/background-color:\s*var\(--tone-light\);/);
  });

  it("keeps chips grey-3 on every neutral surface, so a tag is never white on grey", () => {
    for (const utility of ["surface-muted", "surface-card"]) {
      expect(block(`@utility ${utility}`), utility).toMatch(/--chip:\s*var\(--color-chip\);/);
    }
  });

  it("keeps status text AA on the neutral fills it sits on", () => {
    const theme = tokens();
    for (const text of [...STATUS_TEXT, "destructive"]) {
      for (const surface of ["card", "background", "sidebar", "muted"]) {
        expect(
          contrast(theme[text], theme[surface]),
          `${text} on ${surface}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
    for (const text of STATUS_TEXT) {
      expect(contrast(theme[text], theme.chip), `${text} on chip`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps the focus ring at 3:1 or more on every neutral surface, and white on an ink fill", () => {
    const theme = tokens();
    for (const surface of NEUTRAL_SURFACES) {
      expect(contrast(theme.ring, theme[surface]), `ring on ${surface}`).toBeGreaterThanOrEqual(3);
    }
    expect(
      contrast(theme["primary-foreground"], theme.primary),
      "primary-foreground (ring and icons) on primary",
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps every hover fill apart from its surface and every child above it", () => {
    const theme = tokens();
    const hoverFills = [
      ["muted", "card"],
      ["card", "muted"],
      ["sidebar-accent", "sidebar"],
    ] as const;
    for (const [fill, surface] of hoverFills) {
      expect(contrast(theme[fill], theme[surface]), `${fill} on ${surface}`).toBeGreaterThanOrEqual(
        1.06,
      );
    }
    expect(contrast(theme.chip, theme.muted), "chip on the row hover").toBeGreaterThanOrEqual(1.1);
  });

  it("hovers a filled control with a grey-2 edge that reads on white and on cream, never a darker fill", () => {
    const theme = tokens();
    expect(block("@utility control-edge")).toMatch(
      /box-shadow:\s*inset 0 0 0 1px var\(--color-input\);/,
    );
    for (const surface of ["card", "muted"]) {
      expect(contrast(theme.input, theme[surface]), `edge on ${surface}`).toBeGreaterThanOrEqual(2);
    }
    expect(toHex(theme.accent), "accent is no darker than muted").toBe(toHex(theme.muted));
  });

  it("builds every toned surface from the family variables, not a translucent tint", () => {
    for (const name of TONED_COMPONENT_NAMES) {
      const source = component(name);
      expect(source, `${name} reads tone-styles`).toContain("toneColorClassName");
      expect(source, `${name} has no translucent tone fill`).not.toMatch(
        /(bg|border)-\(--[a-z-]*tone\)\//,
      );
    }
  });

  it("keeps the status hues apart, so a warning never reads as an error", () => {
    const theme = tokens();
    const hues = STATUS_TONES.map((tone) => [tone, oklchOf(linearRgb(theme[tone]))[2]] as const);
    for (const [index, [tone, hue]] of hues.entries()) {
      for (const [otherTone, otherHue] of hues.slice(index + 1)) {
        expect(hueDistance(hue, otherHue), `${tone} and ${otherTone} hues`).toBeGreaterThanOrEqual(
          30,
        );
      }
    }
  });
});
