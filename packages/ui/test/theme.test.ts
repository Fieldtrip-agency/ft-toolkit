import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { toneColorClassName } from "../src/internal/tone-styles";

const THEME = readFileSync(join(import.meta.dirname, "..", "theme.css"), "utf8");
const component = (name: string) =>
  readFileSync(join(import.meta.dirname, "..", "src", "components", `${name}.tsx`), "utf8");
const TONE_STYLES = readFileSync(
  join(import.meta.dirname, "..", "src", "internal", "tone-styles.ts"),
  "utf8",
);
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

const TONES = ["info", "success", "warning", "destructive", "neutral", "brand"] as const;
const STATUS_TONES = ["info", "success", "warning", "destructive"] as const;
// No warning solid renders: Badge keeps warning's tint when asked for a solid and paints its dot with the
// ink (badge-and-icon-button.test.tsx), since a yellow dark enough for white text drifts 12.5° off its hue.
const TONES_WITHOUT_SOLID: ReadonlySet<string> = new Set(["warning"]);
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

const scaledAb = (chroma: string, chromaMax: string) =>
  ["a", "b"]
    .map((channel) => `calc(${channel} * min(var(--${chroma}), var(--${chromaMax}) / hypot(a, b)))`)
    .join(" ");
const TINT_AB = scaledAb("tone-tint-chroma", "tone-tint-chroma-max");
const TONE_RECIPES = {
  "tone-tint": `oklab(from var(--tone) var(--tone-tint-l) ${TINT_AB})`,
  "tone-tint-hover": `oklab(from var(--tone) calc(var(--tone-tint-l) + var(--tone-tint-step)) ${TINT_AB})`,
  "tone-tint-strong": `oklab(from var(--tone) calc(var(--tone-tint-l) + 2 * var(--tone-tint-step)) ${TINT_AB})`,
  "tone-ink": `oklab(from var(--tone) var(--tone-ink-l) ${scaledAb("tone-ink-chroma", "tone-ink-chroma-max")})`,
  "tone-solid":
    "oklab(from var(--tone) clamp(var(--tone-solid-l-min), l, var(--tone-solid-l-max)) a b)",
};
const TILE_RECIPE = `oklab(from var(--tone) var(--tone-tint-l) ${scaledAb("tone-tint-chroma", "tone-tile-chroma-max")})`;

const TONE_TOKENS = {
  tintL: "tone-tint-l",
  tintChroma: "tone-tint-chroma",
  tintChromaMax: "tone-tint-chroma-max",
  tintStep: "tone-tint-step",
  tileChromaMax: "tone-tile-chroma-max",
  inkL: "tone-ink-l",
  inkChroma: "tone-ink-chroma",
  inkChromaMax: "tone-ink-chroma-max",
  solidMin: "tone-solid-l-min",
  solidMax: "tone-solid-l-max",
} as const;

type ToneNumbers = Record<keyof typeof TONE_TOKENS, number>;

const flatten = (css: string) =>
  css.replace(/\s+/g, " ").replaceAll("( ", "(").replaceAll(" )", ")");

const toneNumbersIn = (body: string): Record<string, number> =>
  Object.fromEntries(
    [...body.matchAll(/--(tone-[a-z-]+):\s*(-?[\d.]+);/g)].map(([, name, value]) => [
      name,
      Number(value),
    ]),
  );

function toneNumbers(): ToneNumbers {
  const values = toneNumbersIn(block(":root"));
  return Object.fromEntries(
    Object.entries(TONE_TOKENS)
      .filter(([, token]) => values[token] !== undefined)
      .map(([key, token]) => [key, values[token]]),
  ) as ToneNumbers;
}

// A tone's class in tone-styles.ts may set its own --tone-* numbers (warning raises its tint cap), so
// each tone is checked with the numbers its components render with.
function toneNumbersOf(tone: string, numbers: ToneNumbers): ToneNumbers {
  const root = toneNumbersIn(block(":root"));
  const toneClass = toneColorClassName[tone as keyof typeof toneColorClassName] ?? "";
  const overrides: Record<string, number | undefined> = Object.fromEntries(
    [...toneClass.matchAll(/\[--(tone-[a-z-]+):([^\]]+)\]/g)].map(([, token, value = ""]) => [
      token,
      value.startsWith("var(--") ? root[value.slice("var(--".length, -1)] : Number(value),
    ]),
  );
  return Object.fromEntries(
    Object.entries(TONE_TOKENS).map(([key, token]) => [
      key,
      overrides[token] ?? numbers[key as keyof ToneNumbers],
    ]),
  ) as ToneNumbers;
}

const groupTintL = () =>
  toneNumbersIn(block("@utility surface-muted"))["tone-tint-l"] ?? Number.NaN;

const palette = (): Record<string, Oklch> =>
  Object.fromEntries(
    [...block("@theme static").matchAll(/--color-fieldtrip-([a-z-]+):\s*(#[0-9a-f]{6});/gi)].map(
      ([, name, hex]) => [`fieldtrip-${name}`, oklchOf(fromHex(hex ?? ""))],
    ),
  );

function toneColors([toneL, toneC, toneH]: Oklch, numbers: ToneNumbers, tintL: number) {
  const tintC = Math.min(toneC * numbers.tintChroma, numbers.tintChromaMax);
  const fills = [0, 1, 2].map((steps) =>
    rgbOf(toOklab([tintL + steps * numbers.tintStep, tintC, toneH])),
  );
  const tile = rgbOf(
    toOklab([tintL, Math.min(toneC * numbers.tintChroma, numbers.tileChromaMax), toneH]),
  );
  const ink = rgbOf(
    toOklab([numbers.inkL, Math.min(toneC * numbers.inkChroma, numbers.inkChromaMax), toneH]),
  );
  const solidL = Math.min(Math.max(toneL, numbers.solidMin), numbers.solidMax);
  const solid = rgbOf(toOklab([solidL, toneC, toneH]));
  return { toneH, fills, tile, ink, solid };
}

// Measured after the sRGB clip a browser applies, so an out-of-gamut colour that drifts shows here.
const hueDrift = (color: Rgb, toneH: number) => hueDistance(hueOf(oklabOf(color)), toneH);

function expectToneReadable(
  tone: string,
  tintL: number,
  colors: ReturnType<typeof toneColors>,
  text: { page: Rgb; muted: Rgb },
) {
  const label = `${tone} (tint at ${tintL})`;
  const { toneH, fills, ink, solid } = colors;
  for (const [index, fill] of fills.entries()) {
    expect(ratio(ink, fill), `${label} text on fill step ${index}`).toBeGreaterThanOrEqual(4.5);
  }
  // Muted text holds on the rest and hover steps only; the pressed step never carries it.
  for (const [index, fill] of fills.slice(0, 2).entries()) {
    expect(
      ratio(text.muted, fill),
      `muted-foreground on ${label} fill step ${index}`,
    ).toBeGreaterThanOrEqual(4.5);
  }
  const hasSolid = !TONES_WITHOUT_SOLID.has(tone);
  if (hasSolid) {
    expect(ratio(text.page, solid), `page colour on a solid ${label}`).toBeGreaterThanOrEqual(4.5);
  }
  const parts = { tint: fills[0] ?? text.page, ink, ...(hasSolid ? { solid } : {}) };
  for (const [part, color] of Object.entries(parts)) {
    expect(hueDrift(color, toneH), `${label} ${part} stays in its tone's hue`).toBeLessThanOrEqual(
      12,
    );
  }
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

  it("keeps foreground and muted text AA on the highlight, and the coloured surfaces raise subtle text to muted", () => {
    const theme = tokens();
    for (const text of ["foreground", "muted-foreground"]) {
      expect(contrast(theme[text], theme.highlight), `${text} on highlight`).toBeGreaterThanOrEqual(
        4.5,
      );
    }
    for (const utility of ["surface-highlight", "surface-tone"]) {
      expect(block(`@utility ${utility}`), `${utility} raises subtle to muted`).toMatch(
        /--subtle-foreground:\s*var\(--muted-foreground\);/,
      );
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
      for (const surface of ["accent", "chip"]) {
        expect(
          contrast(theme[text], theme[surface]),
          `${text} on ${surface}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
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
      ["accent", "card"],
      ["accent", "muted"],
      ["muted", "card"],
      ["sidebar-accent", "sidebar"],
    ] as const;
    for (const [fill, surface] of hoverFills) {
      expect(contrast(theme[fill], theme[surface]), `${fill} on ${surface}`).toBeGreaterThanOrEqual(
        1.06,
      );
    }
    expect(contrast(theme.chip, theme.muted), "chip on the row hover").toBeGreaterThanOrEqual(1.1);
    expect(
      contrast(theme.card, theme.accent),
      "a white chip or control on a group's hover",
    ).toBeGreaterThanOrEqual(1.1);
    const numbers = toneNumbers();
    const rowHover = linearRgb(theme.muted);
    const groupHover = linearRgb(theme.accent);
    for (const tone of TONES) {
      const toneColor = oklchOf(linearRgb(theme[tone]));
      const ownNumbers = toneNumbersOf(tone, numbers);
      const [tint] = toneColors(toneColor, ownNumbers, numbers.tintL).fills;
      const [groupTint] = toneColors(toneColor, ownNumbers, groupTintL()).fills;
      expect(
        ratio(tint ?? rowHover, rowHover),
        `${tone} tint on the row hover`,
      ).toBeGreaterThanOrEqual(1.1);
      expect(
        ratio(groupTint ?? groupHover, groupHover),
        `${tone} group tint on a group's hover`,
      ).toBeGreaterThanOrEqual(1.1);
    }
  });

  it("defines the tone colours and the tinted tile as the recipes this test checks", () => {
    const css = flatten(THEME);
    for (const [name, recipe] of Object.entries(TONE_RECIPES)) {
      expect(css, `--color-${name} in theme.css`).toContain(`--color-${name}: ${recipe};`);
    }
    expect(flatten(block("@utility surface-tone")), "the surface-tone fill").toContain(
      `background-color: ${TILE_RECIPE};`,
    );
  });

  it("lowers the tint in a grey group and puts it back on a white tile", () => {
    const rootTintL = toneNumbers().tintL;
    expect(groupTintL()).toBeLessThan(rootTintL);
    expect(toneNumbersIn(block("@utility surface-card"))["tone-tint-l"]).toBe(rootTintL);
  });

  it("builds every toned surface from the tone colours, not a translucent tint", () => {
    expect(TONE_STYLES).toContain('"text-tone-ink"');
    expect(TONE_STYLES).toContain('"bg-tone-tint"');
    expect(TONE_STYLES).toContain('"bg-tone-solid text-background"');
    for (const name of TONED_COMPONENT_NAMES) {
      const source = component(name);
      expect(source, `${name} reads tone-styles`).toContain("toneTintClassName");
      expect(source, `${name} has no translucent tone fill`).not.toMatch(/bg-\(--[a-z-]*tone\)\//);
    }
  });

  it("keeps every tone's text AA 4.5:1 on its tint, hover and pressed fills on white and in a grey group, the page colour AA on its solid, all in the tone's hue", () => {
    const theme = tokens();
    const numbers = toneNumbers();
    expect(Object.keys(numbers)).toHaveLength(Object.keys(TONE_TOKENS).length);
    const text = { page: linearRgb(theme.background), muted: linearRgb(theme["muted-foreground"]) };
    for (const tintL of [numbers.tintL, groupTintL()]) {
      for (const tone of TONES) {
        expectToneReadable(
          tone,
          tintL,
          toneColors(oklchOf(linearRgb(theme[tone])), toneNumbersOf(tone, numbers), tintL),
          text,
        );
      }
    }
  });

  it("sets each tone's own tint cap, so a tone inside a warning surface keeps the shared one", () => {
    const numbers = toneNumbers();
    for (const tone of TONES) {
      expect(toneColorClassName[tone], `${tone} sets its tint cap`).toContain(
        "[--tone-tint-chroma-max:",
      );
      const { tintChromaMax } = toneNumbersOf(tone, numbers);
      if (tone === "warning") {
        expect(tintChromaMax, "warning takes the tile's cap").toBe(numbers.tileChromaMax);
      } else {
        expect(tintChromaMax, `${tone} keeps :root's cap`).toBe(numbers.tintChromaMax);
      }
    }
  });

  // A warning badge's dot is the tone ink (badge.tsx): the yellow itself sinks into its tint.
  it("keeps a warning badge's dot 1.1:1 or more on its tint and hover step, and in its tone's hue, on white and in a group", () => {
    const theme = tokens();
    const numbers = toneNumbersOf("warning", toneNumbers());
    for (const tintL of [numbers.tintL, groupTintL()]) {
      const { toneH, fills, ink } = toneColors(oklchOf(linearRgb(theme.warning)), numbers, tintL);
      for (const [index, fill] of fills.slice(0, 2).entries()) {
        expect(
          ratio(ink, fill),
          `warning dot on fill step ${index} (tint at ${tintL})`,
        ).toBeGreaterThanOrEqual(1.1);
      }
      expect(
        hueDrift(ink, toneH),
        `warning dot (tint at ${tintL}) stays in its tone's hue`,
      ).toBeLessThanOrEqual(12);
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

  // Chromium 159 reads an sRGB colour under 0.02 OKLCH chroma with no hue in `oklch(from …)` and paints the
  // recipe at 0°: Pool's grey rating colour #71717a came out pink. `oklab(from …)` keeps its a and b.
  it("computes every tone recipe in oklab, so a near-grey app colour keeps its hue in the browser", () => {
    const spaces = [
      ...flatten(THEME).matchAll(
        /(?:--color-tone-[a-z-]+|background-color): ([a-z]+)\(from var\(--tone\)/g,
      ),
    ].map(([, space]) => space);

    expect(spaces).toHaveLength(Object.keys(TONE_RECIPES).length + 1);
    expect(new Set(spaces)).toEqual(new Set(["oklab"]));
  });

  it("keeps tone ink, foreground and muted text AA on a tinted tile of every status and palette tone, in the tone's hue", () => {
    const theme = tokens();
    const numbers = toneNumbers();
    const texts = {
      foreground: linearRgb(theme.foreground),
      "muted-foreground": linearRgb(theme["muted-foreground"]),
    };
    const paletteTones = palette();
    const tones = {
      ...Object.fromEntries(TONES.map((tone) => [tone, oklchOf(linearRgb(theme[tone]))])),
      ...paletteTones,
    };
    expect(Object.keys(paletteTones)).toHaveLength(22);
    for (const tintL of [numbers.tintL, groupTintL()]) {
      for (const [tone, toneColor] of Object.entries(tones)) {
        const { toneH, tile, ink } = toneColors(toneColor, numbers, tintL);
        for (const [label, color] of Object.entries({ "tone ink": ink, ...texts })) {
          expect(
            ratio(color, tile),
            `${label} on the ${tone} tile (tint at ${tintL})`,
          ).toBeGreaterThanOrEqual(4.5);
        }
        expect(
          hueDrift(tile, toneH),
          `${tone} tile stays in its tone's hue (tint at ${tintL})`,
        ).toBeLessThanOrEqual(12);
      }
    }
  });
});
