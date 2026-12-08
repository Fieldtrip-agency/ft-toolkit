import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(import.meta.dirname, "..", "src");

// The display roles' line heights are unitless (1.1, 0.95), so `h-(--text-heading--line-height)`
// compiles to `height: 1.1`. A length multiplies by the size: `calc(var(--text-x)*var(--text-x--line-height))`.
// `leading-*` is left alone: line-height takes a unitless value.
const BARE_LINE_HEIGHT =
  /(?<!leading)-(?:\((?:length:)?--text-[\w-]+--line-height\)|\[(?:length:)?var\(--text-[\w-]+--line-height\)\])/g;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) ? [relative(SRC, path)] : [];
  });
}

describe("type role line heights", () => {
  it.each(sourceFiles(SRC))("%s reads no line height as a length on its own", (file) => {
    const source = readFileSync(join(SRC, file), "utf8");
    expect(source.match(BARE_LINE_HEIGHT) ?? []).toEqual([]);
  });
});
