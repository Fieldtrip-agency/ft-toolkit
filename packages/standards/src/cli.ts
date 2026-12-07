#!/usr/bin/env bun
import { resolve } from "node:path";
import { runCheck } from "./check";
import { create } from "./create";
import { parseCreateArgs } from "./create-args";
import { formatReport, installExternalSkills } from "./external-skills";
import { runMcp } from "./mcp";
import { write } from "./sync";
import { runVerify, skipFlag } from "./verify";

const USAGE = [
  "usage: ft <create <dir> [--local] | sync [app-dir] | check [app-dir] [--baseline] |",
  "           verify [app-dir] [--skip=<steps>] | mcp>",
  "  create <dir>   start a new app",
  "  verify         the CI gate: biome, types, architecture, tests, migration journal, ft check;",
  "                 stops at the first failure",
  "  --skip         with verify: comma-separated steps to leave out (arch, db, standards)",
  "  mcp            write MCP server config for your AI tools; run `ft mcp` for the picker",
  "  --baseline     with check: allow the hand-picked spacing there is today, fail only new spacing",
  "  --local        write absolute file: paths to ft-toolkit tarballs; for toolkit development and CI only,",
  "                 never commit that package.json",
].join("\n");

const [command = "help", ...args] = process.argv.slice(2);
const appDir = resolve(args.find((arg) => !arg.startsWith("--")) ?? ".");

// Downloads the shared third-party skills. A failed download warns and never fails the command.
// CI never uses them, and the app's postinstall would otherwise fetch them on every CI install.
function syncExternalSkills(dir: string): void {
  // biome-ignore lint/style/noProcessEnv: CI is set by the CI provider, not app config
  if (process.env.CI) {
    console.info("skipped the shared skills (CI)");
    return;
  }
  const report = installExternalSkills(dir);
  for (const line of formatReport(report)) console.info(line);
  if (report.failed.length > 0) {
    console.warn(
      `could not download some skills (offline?); run \`ft sync\` again later:\n  ${report.failed.join("\n  ")}`,
    );
  }
}

const commands: Record<string, () => number | Promise<number>> = {
  create: async () => {
    let parsed: ReturnType<typeof parseCreateArgs>;
    try {
      parsed = parseCreateArgs(args);
    } catch (error) {
      console.error(`${error instanceof Error ? error.message : error}\n${USAGE}`);
      return 1;
    }
    if (!parsed.dir) {
      console.error(USAGE);
      return 1;
    }
    // The skills arrive through the app's postinstall (`ft sync`), run by create's `bun install`.
    await create(parsed.dir, { local: parsed.local });
    return 0;
  },
  sync: () => {
    const written = write(appDir);
    console.info(written.length ? `updated:\n  ${written.join("\n  ")}` : "already up to date");
    syncExternalSkills(appDir);
    return 0;
  },
  check: () => runCheck(appDir, { baseline: args.includes("--baseline") }),
  verify: () => runVerify(appDir, { skip: skipFlag(args) }),
  mcp: () =>
    runMcp(args, {
      cwd: process.cwd(),
      isTTY: Boolean(process.stdin.isTTY),
      out: console.info,
      err: console.error,
    }),
  help: () => {
    console.info(USAGE);
    return 0;
  },
};

const wantsHelp = args.some((arg) => arg === "--help" || arg === "-h");
const handler = wantsHelp && command !== "mcp" ? commands.help : commands[command];
if (!handler) console.error(USAGE);

try {
  process.exit(handler ? await handler() : 1);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
