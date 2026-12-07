import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { runCheck } from "./check";

export type Runner = (command: string[], cwd: string) => number;

type Context = { appDir: string; runner: Runner; scripts: Record<string, string> };

type Step = {
  name: string;
  label: string;
  skipReason?: (context: Context) => string | null;
  run: (context: Context) => number;
};

const command = (argv: string[]) => (context: Context) => context.runner(argv, context.appDir);
const script = (name: string) => command(["bun", "run", name]);
const needsScript = (name: string) => (context: Context) =>
  name in context.scripts ? null : `no "${name}" script in package.json`;

// The order of verify.yml before it called `ft verify`: cheap static checks first.
export const STEPS = [
  { name: "biome", label: "Biome", run: command(["bunx", "biome", "ci", "."]) },
  { name: "types", label: "Types", run: command(["bunx", "tsc", "--noEmit"]) },
  {
    name: "arch",
    label: "Architecture",
    skipReason: needsScript("lint:arch"),
    run: script("lint:arch"),
  },
  { name: "test", label: "Unit tests", run: script("test") },
  {
    name: "db",
    label: "Migration journal",
    skipReason: needsScript("db:check"),
    run: script("db:check"),
  },
  { name: "standards", label: "Agent standards", run: ({ appDir }) => runCheck(appDir) },
] as const satisfies readonly Step[];

const stepNames: readonly string[] = STEPS.map((step) => step.name);

export function skipFlag(args: string[]): string[] {
  const names = args
    .filter((arg) => arg.startsWith("--skip="))
    .flatMap((arg) => arg.slice("--skip=".length).split(","))
    .map((name) => name.trim())
    .filter(Boolean);
  const unknown = names.filter((name) => !stepNames.includes(name));
  if (unknown.length > 0)
    throw new Error(
      `unknown verify step: ${unknown.join(", ")}; steps are ${stepNames.join(", ")}`,
    );
  return names;
}

const spawnRunner: Runner = ([program = "", ...rest], cwd) => {
  const { status, error } = spawnSync(program, rest, { cwd, stdio: "inherit" });
  if (error) console.error(error.message);
  return status ?? 1;
};

function readScripts(appDir: string): Record<string, string> {
  const path = join(appDir, "package.json");
  if (!existsSync(path)) throw new Error("no package.json here; run `ft verify` from the app");
  const manifest = JSON.parse(readFileSync(path, "utf8")) as { scripts?: Record<string, string> };
  return manifest.scripts ?? {};
}

export function runVerify(
  appDir: string,
  { skip = [] as string[] } = {},
  runner: Runner = spawnRunner,
): number {
  const context: Context = { appDir, runner, scripts: readScripts(appDir) };
  for (const step of STEPS as readonly Step[]) {
    const reason = skip.includes(step.name) ? "--skip" : step.skipReason?.(context);
    if (reason) {
      console.info(`- ${step.label}: skipped (${reason})`);
      continue;
    }
    console.info(`> ${step.label}`);
    const status = step.run(context);
    if (status !== 0) {
      console.error(`${step.label} failed`);
      return status;
    }
  }
  console.info("verify passed");
  return 0;
}
