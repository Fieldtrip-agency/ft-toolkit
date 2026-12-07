import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import * as clack from "@clack/prompts";
import { CURATED_SERVERS, SERVER_HINTS } from "./mcp-servers";

type Entry = (url: string) => Record<string, string>;
type Applied = { text: string; notes: string[] };
type Format = {
  file: string;
  configured: (text: string) => string[];
  apply: (text: string | null, names: string[]) => Applied;
};
type Table = Record<string, unknown>;

const curatedNames = Object.keys(CURATED_SERVERS);
const isCurated = (name: string) => name in CURATED_SERVERS;
const isTable = (value: unknown): value is Table =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const detectEol = (text: string) => (text.includes("\r\n") ? "\r\n" : "\n");
const keptNote = (name: string) => `${name} has custom settings; kept`;

const JSON_REFUSAL = "contains comments or is not a JSON object; edit it by hand";
const BOM = "\uFEFF";

function readJson(text: string | null, key: string) {
  const bom = text?.startsWith(BOM) ? BOM : "";
  const body = (text ?? "").slice(bom.length);
  let config: unknown = {};
  if (body.trim()) {
    try {
      config = JSON.parse(body);
    } catch {
      throw new Error(JSON_REFUSAL);
    }
  }
  const servers = isTable(config) ? (config[key] === undefined ? {} : config[key]) : null;
  if (!isTable(config) || !isTable(servers)) throw new Error(JSON_REFUSAL);
  return { bom, config, servers };
}

type JsonServer = { keep: false } | { keep: true; value: unknown; note?: string };

function jsonServer(name: string, value: unknown, names: string[], entry: Entry): JsonServer {
  if (!isCurated(name)) return { keep: true, value };
  if (names.includes(name))
    return {
      keep: true,
      value: { ...(isTable(value) ? value : {}), ...entry(CURATED_SERVERS[name]) },
    };
  const managedKeys = Object.keys(entry(""));
  if (isTable(value) && Object.keys(value).every((field) => managedKeys.includes(field)))
    return { keep: false };
  return { keep: true, value, note: keptNote(name) };
}

function jsonFormat(file: string, key: string, entry: Entry): Format {
  return {
    file,
    configured: (text) => Object.keys(readJson(text, key).servers).filter(isCurated),
    apply: (text, names) => {
      const { bom, config, servers } = readJson(text, key);
      const results = Object.entries(servers).map(
        ([name, value]) => [name, jsonServer(name, value, names, entry)] as const,
      );
      const next: Table = Object.fromEntries(
        results.flatMap(([name, result]) => (result.keep ? [[name, result.value]] : [])),
      );
      const notes = results.flatMap(([, result]) =>
        result.keep && result.note ? [result.note] : [],
      );
      for (const name of names) next[name] ??= entry(CURATED_SERVERS[name]);
      const eol = detectEol(text ?? "");
      const json = `${JSON.stringify({ ...config, [key]: next }, null, 2)}\n`;
      return { text: bom + json.replaceAll("\n", eol), notes };
    },
  };
}

function parseToml(text: string): { root: Table; servers: Table } {
  let root: unknown;
  try {
    root = Bun.TOML.parse(text);
  } catch {
    throw new Error("is not valid TOML; edit it by hand");
  }
  const servers = (root as Table).mcp_servers ?? {};
  if (!isTable(servers)) throw new Error("mcp_servers is not a table; edit it by hand");
  return { root: root as Table, servers };
}

const HEADER_LINE = /^\s*\[/;
const tableHeader = (name: string) =>
  new RegExp(`^\\s*\\[\\s*mcp_servers\\s*\\.\\s*(?:${name}|"${name}")\\s*\\](?:\\s*#.*)?\\s*$`);

function locateTable(lines: string[], name: string): { start: number; end: number } {
  const matches = lines.flatMap((line, index) => (tableHeader(name).test(line) ? [index] : []));
  if (matches.length !== 1)
    throw new Error(
      `${name} is defined inline/dotted; edit it by hand or convert to a [mcp_servers.${name}] table`,
    );
  const start = matches[0];
  let end = lines.findIndex((line, index) => index > start && HEADER_LINE.test(line));
  if (end === -1) end = lines.length;
  return { start, end };
}

const withEntries = (root: Table, servers: Table): Table => {
  const { mcp_servers: _, ...rest } = root;
  return Object.keys(servers).length > 0 ? { ...rest, mcp_servers: servers } : rest;
};

function setTomlUrl(lines: string[], name: string, url: string, eol: string): void {
  const { start, end } = locateTable(lines, name);
  const urlLine = `url = "${url}"`;
  const at = lines.findIndex(
    (line, index) => index > start && index < end && /^\s*url\s*=/.test(line),
  );
  if (at === -1) lines.splice(start + 1, 0, urlLine + eol);
  else lines[at] = urlLine + (/\r?\n$/.exec(lines[at])?.[0] ?? "");
}

// Comment lines just above the next header belong to that header, so they stay.
function removeTomlTable(lines: string[], name: string): void {
  const { start, end } = locateTable(lines, name);
  let removeEnd = end;
  while (removeEnd > start + 1 && /^\s*#/.test(lines[removeEnd - 1])) removeEnd--;
  lines.splice(start, removeEnd - start);
}

type TomlEdit = "unchanged" | "changed" | "added" | "kept";

function editTomlServer(
  lines: string[],
  name: string,
  selected: boolean,
  existing: unknown,
  eol: string,
): TomlEdit {
  const url = CURATED_SERVERS[name];
  if (existing === undefined) return selected ? "added" : "unchanged";
  if (selected) {
    if (isTable(existing) && existing.url === url) return "unchanged";
    setTomlUrl(lines, name, url, eol);
    return "changed";
  }
  if (isTable(existing) && Object.keys(existing).every((field) => field === "url")) {
    removeTomlTable(lines, name);
    return "changed";
  }
  return "kept";
}

function expectedTomlServers(servers: Table, names: string[], edits: Map<string, TomlEdit>): Table {
  const expected: Table = { ...servers };
  for (const [name, edit] of edits) {
    const existing = servers[name];
    if (names.includes(name) && edit !== "kept")
      expected[name] = { ...(isTable(existing) ? existing : {}), url: CURATED_SERVERS[name] };
    else if (edit === "changed") delete expected[name];
  }
  return expected;
}

function joinToml(lines: string[], added: string[], eol: string): string {
  const head = lines.join("");
  const tables = added.map(
    (name) => `[mcp_servers.${name}]${eol}url = "${CURATED_SERVERS[name]}"${eol}`,
  );
  const separator = head && tables.length ? (head.endsWith("\n") ? eol : eol + eol) : "";
  return head + separator + tables.join(eol);
}

// The line edits are textual, so re-parse and compare to catch any edit TOML reads differently.
function assertTomlMatches(result: string, root: Table, expected: Table): void {
  let actual: ReturnType<typeof parseToml>;
  try {
    actual = parseToml(result);
  } catch {
    throw new Error("could not be edited safely; edit it by hand");
  }
  if (!isDeepStrictEqual(withEntries(actual.root, actual.servers), withEntries(root, expected)))
    throw new Error("could not be edited safely; edit it by hand");
}

const tomlFormat: Format = {
  file: join(".codex", "config.toml"),
  configured: (text) => Object.keys(parseToml(text).servers).filter(isCurated),
  apply: (text, names) => {
    const source = text ?? "";
    const eol = detectEol(source);
    const { root, servers } = parseToml(source);
    const lines = source.split(/(?<=\n)/).filter(Boolean);
    const edits = new Map(
      curatedNames.map((name) => [
        name,
        editTomlServer(lines, name, names.includes(name), servers[name], eol),
      ]),
    );
    const editedNames = (edit: TomlEdit) =>
      [...edits].flatMap(([name, value]) => (value === edit ? [name] : []));
    const notes = editedNames("kept").map(keptNote);
    const added = editedNames("added");
    if (added.length === 0 && editedNames("changed").length === 0) return { text: source, notes };

    const result = joinToml(lines, added, eol);
    assertTomlMatches(result, root, expectedTomlServers(servers, names, edits));
    return { text: result, notes };
  },
};

const TOOLS: Record<string, Format> = {
  claude: jsonFormat(".mcp.json", "mcpServers", (url) => ({ type: "http", url })),
  cursor: jsonFormat(join(".cursor", "mcp.json"), "mcpServers", (url) => ({ url })),
  vscode: jsonFormat(join(".vscode", "mcp.json"), "servers", (url) => ({ type: "http", url })),
  codex: tomlFormat,
  // Gemini CLI reads `httpUrl` as streamable HTTP; `url` is SSE. https://geminicli.com/docs/tools/mcp-server/
  gemini: jsonFormat(join(".gemini", "settings.json"), "mcpServers", (url) => ({ httpUrl: url })),
};
const toolNames = Object.keys(TOOLS);

export const applyServers = (tool: string, text: string | null, names: string[]) =>
  TOOLS[tool].apply(text, names);

export const configuredServers = (tool: string, text: string | null) =>
  text ? TOOLS[tool].configured(text) : [];

export const USAGE = [
  "usage: ft mcp [--tools <tool,...>] [--servers <server,...>]",
  `  tools:   ${toolNames.join(", ")}`,
  `  servers: ${curatedNames.join(", ")}`,
  "  without a terminal both flags are required; otherwise missing ones are prompted",
].join("\n");

class UsageError extends Error {}

const FLAG = /^--(tools|servers)(?:=(.*))?$/;
const splitList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export function parseMcpArgs(args: string[]): { tools?: string[]; servers?: string[] } {
  const parsed: { tools?: string[]; servers?: string[] } = {};
  for (let index = 0; index < args.length; index++) {
    const match = FLAG.exec(args[index]);
    if (!match) throw new UsageError(`unknown option ${args[index]}`);
    const value = match[2] ?? args[++index];
    if (value === undefined) throw new UsageError(`${args[index - 1]} needs a value`);
    const list = splitList(value);
    if (list.length === 0) throw new UsageError(`--${match[1]} needs at least one value`);
    parsed[match[1] as "tools" | "servers"] = list;
  }
  return parsed;
}

const unknownNames = (label: string, names: string[], valid: string[]) => {
  const unknown = names.filter((name) => !valid.includes(name));
  return unknown.length > 0
    ? `unknown ${label} ${unknown.join(", ")}; valid: ${valid.join(", ")}`
    : null;
};

function validate(label: string, names: string[], valid: string[]) {
  const problem = unknownNames(label, names, valid);
  if (problem) throw new UsageError(problem);
}

export type Choice = { value: string; hint: string };
export type Prompts = {
  intro: (title: string) => void;
  outro: (message: string) => void;
  cancel: (message: string) => void;
  select: (request: {
    message: string;
    choices: Choice[];
    initialValues: string[];
    required: boolean;
  }) => Promise<string[] | null>;
};

const clackPrompts: Prompts = {
  intro: clack.intro,
  outro: clack.outro,
  cancel: clack.cancel,
  select: async ({ message, choices, initialValues, required }) => {
    const picked = await clack.multiselect({
      message,
      options: choices.map(({ value, hint }) => ({ value, label: value, hint })),
      initialValues,
      required,
    });
    return clack.isCancel(picked) ? null : picked;
  },
};

export type McpIo = {
  cwd: string;
  isTTY: boolean;
  prompts?: Prompts;
  out: (text: string) => void;
  err: (text: string) => void;
};

const readIfExists = (path: string) => (existsSync(path) ? readFileSync(path, "utf8") : null);

function currentlyConfigured(cwd: string) {
  const byTool = toolNames.map((tool) => {
    try {
      return { tool, names: configuredServers(tool, readIfExists(join(cwd, TOOLS[tool].file))) };
    } catch {
      return { tool, names: [] };
    }
  });
  return {
    tools: byTool.filter(({ names }) => names.length > 0).map(({ tool }) => tool),
    servers: curatedNames.filter((name) => byTool.some(({ names }) => names.includes(name))),
  };
}

type Planned = {
  file: string;
  path: string;
  before: string | null;
  after: string;
  notes: string[];
};

function plan(cwd: string, tools: string[], servers: string[]) {
  const failures: string[] = [];
  const planned = tools.flatMap((tool): Planned[] => {
    const { file } = TOOLS[tool];
    const path = join(cwd, file);
    try {
      const before = readIfExists(path);
      const { text, notes } = TOOLS[tool].apply(before, servers);
      return [{ file, path, before, after: text, notes }];
    } catch (error) {
      failures.push(`${file}: ${error instanceof Error ? error.message : error}`);
      return [];
    }
  });
  return { planned, failures };
}

function writeAtomically(path: string, text: string) {
  mkdirSync(dirname(path), { recursive: true });
  const temporary = `${path}.${process.pid}.tmp`;
  try {
    writeFileSync(temporary, text);
    renameSync(temporary, path);
  } catch (error) {
    rmSync(temporary, { force: true });
    throw error;
  }
}

type Selection = { tools: string[]; servers: string[] };

async function promptSelection(
  prompts: Prompts,
  cwd: string,
  toolFlag: string[] | undefined,
  serverFlag: string[] | undefined,
): Promise<Selection | null> {
  prompts.intro("ft mcp");
  const configured = currentlyConfigured(cwd);
  const tools =
    toolFlag ??
    (await prompts.select({
      message: "AI tools",
      choices: toolNames.map((value) => ({ value, hint: TOOLS[value].file })),
      initialValues: configured.tools,
      required: true,
    }));
  if (!tools) return null;
  const servers =
    serverFlag ??
    (await prompts.select({
      message: "MCP servers",
      choices: curatedNames.map((value) => ({ value, hint: SERVER_HINTS[value] })),
      initialValues: configured.servers,
      required: false,
    }));
  return servers ? { tools, servers } : null;
}

function writePlan(planned: Planned[], io: McpIo): void {
  const changed = planned.filter(({ before, after }) => after !== before);
  for (const { path, after } of changed) writeAtomically(path, after);
  for (const { file, notes } of planned) for (const note of notes) io.out(`${file}: ${note}`);
  io.out(
    changed.length
      ? `updated:\n  ${changed.map(({ file }) => file).join("\n  ")}`
      : "already up to date",
  );
}

async function configureMcp(args: string[], io: McpIo): Promise<number> {
  const prompts = io.prompts ?? clackPrompts;
  const { tools: toolFlag, servers: serverFlag } = parseMcpArgs(args);
  const interactive = !(toolFlag && serverFlag);
  if (!io.isTTY && interactive) {
    io.err(USAGE);
    return 1;
  }
  if (toolFlag) validate("tool", toolFlag, toolNames);
  if (serverFlag) validate("server", serverFlag, curatedNames);
  if (!existsSync(join(io.cwd, "package.json")))
    throw new Error("no package.json here; run `ft mcp` from the app directory");

  const selection = interactive
    ? await promptSelection(prompts, io.cwd, toolFlag, serverFlag)
    : { tools: toolFlag, servers: serverFlag };
  if (!selection) {
    prompts.cancel("aborted");
    return 130;
  }

  const { planned, failures } = plan(io.cwd, selection.tools, selection.servers);
  if (failures.length > 0) {
    for (const failure of failures) io.err(failure);
    return 1;
  }
  writePlan(planned, io);
  const reminder = "authenticate each server in your AI tool on first use";
  if (interactive) prompts.outro(reminder);
  else io.out(reminder);
  return 0;
}

export async function runMcp(args: string[], io: McpIo): Promise<number> {
  if (args.some((arg) => arg === "--help" || arg === "-h")) {
    io.out(USAGE);
    return 0;
  }
  try {
    return await configureMcp(args, io);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    io.err(error instanceof UsageError ? `${message}\n${USAGE}` : message);
    return 1;
  }
}
