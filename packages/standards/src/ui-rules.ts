import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

// The plumbing and look rules of the "UI" section of the standard that a pattern can catch.
// Type scale: an app picks a role (text-sm, text-heading, ...) and never a size or weight of its own;
// Tailwind's own steps from text-lg up are off the scale, because each one is a guess between roles,
// so a change of scale happens once, in the toolkit. `em` sizes are relative to their parent
// (inline code in running text), so they follow the scale.
// Spacing and colour: plain lengths and colour literals are flagged; var(), env() and calc()
// pass, because safe-area insets, full-bleed offsets and token references need them.
const SPACING = "(?:space-[xy]|gap-[xy]|gap|p[xytrblse]?|m[xytrblse]?)";

const RULES = [
  { pattern: /\btext-\[[\d.]+(?:px|rem)\]/g, reason: "hand-set font size" },
  {
    pattern: /(?<![\w-])text-(?:lg|xl|[2-9]xl)\b/g,
    reason: "size outside the type roles (heading, lead, stat-sm, title-sm, title, stat, display)",
  },
  {
    pattern: /(?<![\w-])text-(?:xs|2xs|3xs)\b/g,
    reason: "below the 14px floor, use text-sm",
  },
  {
    pattern: /(?<![\w-])(?:group-|peer-)?hover(?:\/[\w-]+)?:[^\s"'`]*(?:rotate|spin)[^\s"'`]*/g,
    reason: "no rotating or spinning icons on hover",
  },
  { pattern: /\bfont-\[\d+\]/g, reason: "hand-set font weight" },
  {
    pattern: /\bfont-(?:bold|extrabold|black)\b/g,
    reason: "weight outside regular, medium, semibold",
  },
  {
    pattern: new RegExp(`(?<![\\w-])-?${SPACING}-\\[-?[\\d.]+(?:px|rem|em)?\\]`, "g"),
    reason: "hand-set spacing, use the spacing scale",
  },
  {
    pattern:
      /(?<![\w-])[a-z]+(?:-[a-z]+)*-\[(?:#[0-9a-fA-F]{3,8}\]|(?:rgba?|hsla?|oklch|oklab)\()/g,
    reason: "hand-set colour, use a token",
  },
  {
    pattern: /(?<![\w-])rounded(?:-[trblse]{1,2})?-(?:\[[^\]]+\]|4xl)/g,
    reason: "radius outside the roles (sm, md, lg, xl, 2xl, 3xl, full)",
  },
  { pattern: /(?<![\w-])shadow-\[[^\]]+\]/g, reason: "hand-set shadow, use a shadow token" },
  {
    pattern:
      /\b(?:color|background(?:Color)?|border(?:Color)?|fill|stroke):\s*["'`](?:#|rgba?\(|hsla?\(|oklch\()/g,
    reason: "hand-set colour in a style, use a token",
  },
  { pattern: /\btransition-all\b/g, reason: "transition-all, animate only what changes" },
  { pattern: /(?<![\w-])dark:[^\s"'`]+/g, reason: "dark variant, Fieldtrip apps are light only" },
  {
    pattern:
      /from "(?:@mui\/|@chakra-ui\/|antd|@mantine\/|@headlessui\/|react-bootstrap|@nextui-org\/|@heroui\/|react-icons|@heroicons\/|@tabler\/icons|@phosphor-icons|framer-motion|@radix-ui\/)/g,
    reason: "another UI library; use @fieldtripagency/ui, lucide-react, radix-ui and motion",
  },
];

// Interface copy, the Fieldtrip voice a pattern can catch: no em dashes, no exclamation marks, no
// jargon standing in for the specific thing. Only the text a person reads is checked (JSX text and
// string literals, comments skipped), so class names and code never match. A lone dash is an
// empty table cell, not punctuation, and passes.
const COPY_RULES = [
  { pattern: /—/g, reason: "em dash in copy, use a comma, full stop or colon" },
  {
    pattern: /(?<=[\p{L}\d)'’])!(?=\s|$)/gu,
    reason: "exclamation mark in copy, let the words carry it",
    copyOnly: true,
  },
  {
    pattern:
      /\b(?:leverag(?:e|es|ed|ing)|synerg(?:y|ies)|solutions?|ecosystems?|seamless(?:ly)?)\b/gi,
    reason: "jargon in copy, say the specific thing",
  },
];

const COPY_TEXT = /"([^"\n]*)"|'([^'\n]*)'|`([^`$\n]*)`|>([^<>{}\n]+)</g;
// A test asserts copy it does not own, and a model prompt is read by a model, not a person: a file
// marked `// not-interface-copy: <what>` (a prompt, a schema description) skips the copy rules.
const NOT_INTERFACE_COPY = /not-interface-copy:/;
const TEST_FILE = /\.test\.tsx?$/;
const COMMENT_LINE = /^\s*(?:\/\/|\/\*|\*)/;
// Copy is a sentence or a label: it starts with a capital and has a space or ends a JSX text. A class
// string (`hidden!`, Tailwind's important suffix) starts lower case and never matches.
const LOOKS_LIKE_COPY = /^\s*[\p{Lu}\d]/u;

function copyProblems(line: string): string[] {
  if (COMMENT_LINE.test(line)) return [];
  return [...line.matchAll(COPY_TEXT)].flatMap((match) => {
    const text = match.slice(1).find((group) => group !== undefined) ?? "";
    if (text.trim() === "—") return [];
    return COPY_RULES.filter(({ copyOnly }) => !copyOnly || LOOKS_LIKE_COPY.test(text)).flatMap(
      ({ pattern, reason }) =>
        [...text.matchAll(pattern)].map(([found]) => `"${text.trim()}" ${found} (${reason})`),
    );
  });
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

function uiRuleHits(appDir: string): Map<string, string[]> {
  const srcDir = join(appDir, "src");
  if (!existsSync(srcDir)) return new Map();
  const hits = sourceFiles(srcDir).map((path) => {
    const source = readFileSync(path, "utf8");
    const checksCopy = !TEST_FILE.test(path) && !NOT_INTERFACE_COPY.test(source);
    const file = relative(appDir, path);
    const found = source
      .split("\n")
      .flatMap((line, index) =>
        [
          ...RULES.flatMap(({ pattern, reason }) =>
            [...line.matchAll(pattern)].map(([match]) => `${match} (${reason})`),
          ),
          ...(checksCopy ? copyProblems(line) : []),
        ].map((problem) => `${file}:${index + 1} ${problem}`),
      );
    return [file, found] as const;
  });
  return new Map(hits.filter(([, found]) => found.length > 0));
}

export const UI_BASELINE = ".ft-ui-baseline";
const UI_BASELINE_HEADER = [
  "# UI-rule hits allowed per file while the app moves to @fieldtripagency/ui.",
  "# `ft check` fails when a file gains more. Rewrite it with `ft check --baseline` after removing some.",
];

/**
 * `src/file.tsx:12 text-[13px] (hand-set font size)` for every match of a UI or copy rule, except
 * in files still within the app's UI baseline. Unlike spacing, the rules apply without a baseline.
 */
export function uiRuleProblems(appDir: string): string[] {
  return overBaseline(uiRuleHits(appDir), readBaseline(appDir, UI_BASELINE) ?? new Map());
}

/** Records today's UI-rule hits per file, so only new ones fail. Returns the total. */
export function writeUiBaseline(appDir: string): number {
  return writeBaseline(appDir, UI_BASELINE, UI_BASELINE_HEADER, uiRuleHits(appDir));
}

// Each padding, margin or gap an app picks by hand is a guess the next screen guesses differently.
// Stack, Inline, Grid, Item, Card and Page own spacing through the theme's roles instead. Zero
// resets pass; a file marked `// signature-surface: <what>` is free, like the rest of that layer.
const HAND_PICKED_SPACING = new RegExp(
  `(?<![\\w-])(?:[a-z0-9]+:)*-?${SPACING}-(?:\\d+(?:\\.\\d+)?|px)\\b(?<!-0)`,
  "g",
);
const SIGNATURE_SURFACE = /signature-surface:/;
const SPACING_REASON = "(hand-picked spacing; use Stack, Inline, Grid or Item)";

export const SPACING_BASELINE = ".ft-spacing-baseline";
const BASELINE_HEADER = [
  "# Hand-picked spacing allowed per file while it moves to Stack, Inline, Grid and Item.",
  "# `ft check` fails when a file gains more. Rewrite it with `ft check --baseline` after removing some.",
];

function handPickedSpacing(appDir: string): Map<string, string[]> {
  const srcDir = join(appDir, "src");
  const byFile = new Map<string, string[]>();
  if (!existsSync(srcDir)) return byFile;
  for (const path of sourceFiles(srcDir).filter((file) => file.endsWith(".tsx"))) {
    const source = readFileSync(path, "utf8");
    if (SIGNATURE_SURFACE.test(source)) continue;
    const file = relative(appDir, path);
    const found = source
      .split("\n")
      .flatMap((line, index) =>
        [...line.matchAll(HAND_PICKED_SPACING)].map(([match]) => `${file}:${index + 1} ${match}`),
      );
    if (found.length > 0) byFile.set(file, found);
  }
  return byFile;
}

// A baseline file holds `<count> <file>` lines: how many hits each file may keep.
function readBaseline(appDir: string, name: string): Map<string, number> | undefined {
  const path = join(appDir, name);
  if (!existsSync(path)) return undefined;
  const entries = readFileSync(path, "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      const [count = "0", ...file] = line.split(" ");
      return [file.join(" "), Number(count)] as const;
    });
  return new Map(entries);
}

function writeBaseline(
  appDir: string,
  name: string,
  header: string[],
  byFile: Map<string, string[]>,
): number {
  const lines = [...byFile]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([file, found]) => `${found.length} ${file}`);
  writeFileSync(join(appDir, name), `${[...header, ...lines].join("\n")}\n`);
  return [...byFile.values()].reduce((sum, found) => sum + found.length, 0);
}

/** Every hit of each file that has more hits than its baseline allows. */
function overBaseline(byFile: Map<string, string[]>, baseline: Map<string, number>): string[] {
  return [...byFile]
    .filter(([file, found]) => found.length > (baseline.get(file) ?? 0))
    .flatMap(([, found]) => found);
}

/** Until an app writes a baseline the rule only counts, so upgrading the toolkit never breaks it. */
export function spacingProblems(appDir: string): {
  enforced: boolean;
  total: number;
  problems: string[];
} {
  const byFile = handPickedSpacing(appDir);
  const total = [...byFile.values()].reduce((sum, found) => sum + found.length, 0);
  const baseline = readBaseline(appDir, SPACING_BASELINE);
  if (!baseline) return { enforced: false, total, problems: [] };
  const problems = overBaseline(byFile, baseline).map((line) => `${line} ${SPACING_REASON}`);
  return { enforced: true, total, problems };
}

/** Records today's hand-picked spacing per file, so only new spacing fails. Returns the total. */
export function writeSpacingBaseline(appDir: string): number {
  return writeBaseline(appDir, SPACING_BASELINE, BASELINE_HEADER, handPickedSpacing(appDir));
}

// A piece the kit is missing, composed in the app until it is reviewed for the toolkit. Listed on
// every `ft check` so open gaps stay visible; never a failure, because composing is the rule.
// A block comment ends at its `*/`, so code after it on the same line is not part of the gap.
const TOOLKIT_GAP = /(?:\/\/|\/\*)\s*toolkit-gap:\s*(.+?)\s*(?=\*\/|$)/g;

/** `src/file.tsx:12 <what is missing>` for every `// toolkit-gap: <what>` marker. */
export function toolkitGaps(appDir: string): string[] {
  const srcDir = join(appDir, "src");
  if (!existsSync(srcDir)) return [];
  return sourceFiles(srcDir).flatMap((path) =>
    readFileSync(path, "utf8")
      .split("\n")
      .flatMap((line, index) =>
        [...line.matchAll(TOOLKIT_GAP)].map(
          ([, gap]) => `${relative(appDir, path)}:${index + 1} ${gap}`,
        ),
      ),
  );
}
