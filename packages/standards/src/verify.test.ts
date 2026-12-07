import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { type Runner, runVerify, skipFlag } from "./verify";

function app(scripts: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), "ft-verify-"));
  writeFileSync(join(dir, "package.json"), JSON.stringify({ scripts }));
  return dir;
}

function recorder(failOn?: string) {
  const ran: string[] = [];
  const runner: Runner = (command) => {
    const line = command.join(" ");
    ran.push(line);
    return line === failOn ? 3 : 0;
  };
  return { ran, runner };
}

const allScripts = {
  test: "vitest run",
  "lint:arch": "depcruise src",
  "db:check": "drizzle-kit check",
};

describe("ft verify", () => {
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});

  it("runs the CI steps in order", () => {
    const { ran, runner } = recorder();
    expect(runVerify(app(allScripts), { skip: ["standards"] }, runner)).toBe(0);
    expect(ran).toEqual([
      "bunx biome ci .",
      "bunx tsc --noEmit",
      "bun run lint:arch",
      "bun run test",
      "bun run db:check",
    ]);
  });

  it("stops at the first failure and returns its status", () => {
    const { ran, runner } = recorder("bunx tsc --noEmit");
    expect(runVerify(app(allScripts), { skip: ["standards"] }, runner)).toBe(3);
    expect(ran).toEqual(["bunx biome ci .", "bunx tsc --noEmit"]);
  });

  it("skips the architecture and migration steps when the app has no script for them", () => {
    const { ran, runner } = recorder();
    expect(runVerify(app({ test: "vitest run" }), { skip: ["standards"] }, runner)).toBe(0);
    expect(ran).toEqual(["bunx biome ci .", "bunx tsc --noEmit", "bun run test"]);
  });

  it("leaves out the steps named in --skip", () => {
    const { ran, runner } = recorder();
    runVerify(app(allScripts), { skip: skipFlag(["--skip=db,standards"]) }, runner);
    expect(ran).not.toContain("bun run db:check");
  });

  it("fails on the agent standards step outside an app on the standard", () => {
    const { runner } = recorder();
    expect(runVerify(app(allScripts), {}, runner)).toBe(1);
  });

  it("refuses an unknown step name", () => {
    expect(() => skipFlag(["--skip=lint"])).toThrow("unknown verify step: lint");
  });

  it("refuses a directory without package.json", () => {
    const { runner } = recorder();
    expect(() => runVerify(mkdtempSync(join(tmpdir(), "ft-verify-")), {}, runner)).toThrow(
      "no package.json",
    );
  });
});
