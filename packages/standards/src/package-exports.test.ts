import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const PACKAGES_DIR = join(import.meta.dirname, "..", "..");

type Manifest = { name: string; exports?: unknown; files?: string[] };

function exportTargets(exports: unknown): string[] {
  if (typeof exports === "string") return [exports];
  if (exports && typeof exports === "object") return Object.values(exports).flatMap(exportTargets);
  return [];
}

// npm publishes only what `files` lists, so an export outside it resolves inside this repo and
// fails in every app (ui 0.20.1 exported fonts.css without publishing it).
function isPublished(target: string, files: string[]): boolean {
  const path = target.replace(/^\.\//, "");
  return files
    .filter((entry) => !entry.startsWith("!"))
    .some((entry) => path === entry || path.startsWith(`${entry}/`));
}

const manifests: Manifest[] = readdirSync(PACKAGES_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => JSON.parse(readFileSync(join(PACKAGES_DIR, entry.name, "package.json"), "utf8")))
  .filter((manifest: Manifest) => manifest.exports !== undefined);

describe("published packages", () => {
  it.each(manifests)("$name publishes every file it exports", (manifest) => {
    const unpublished = exportTargets(manifest.exports).filter(
      (target) => !isPublished(target, manifest.files ?? []),
    );
    expect(unpublished).toEqual([]);
  });
});
