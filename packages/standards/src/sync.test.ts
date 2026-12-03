import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  applyManagedBlock,
  BLOCK_END,
  BLOCK_START,
  claudeFilesIgnoringAgents,
  PACKAGE_ROOT,
  staleFiles,
  WORKFLOW_REF,
  write,
} from "./sync";

describe("applyManagedBlock", () => {
  it("creates AGENTS.md with the block and an app section", () => {
    const created = applyManagedBlock(null);
    expect(created).toContain(BLOCK_START);
    expect(created).toContain("## This app");
  });

  it("replaces only the managed block and keeps app facts", () => {
    const existing = `# AGENTS.md\n\n${BLOCK_START} v0.0.1 -->\nold\n${BLOCK_END}\n\n## This app\n- fact\n`;
    const updated = applyManagedBlock(existing);
    expect(updated).not.toContain("\nold\n");
    expect(updated).toContain("## Fieldtrip toolkit standard");
    expect(updated).toContain("## This app\n- fact");
  });

  it("keeps the version out of the block so a release alone never makes apps stale", () => {
    const header = applyManagedBlock(null)
      .split("\n")
      .find((line) => line.startsWith(BLOCK_START));
    expect(header).not.toMatch(/v\d+\.\d+\.\d+/);
  });

  it("swaps a block written before the ib → ft rename instead of adding a second one", () => {
    const existing =
      "# AGENTS.md\n\n<!-- ib:standard:start -->\nold\n<!-- ib:standard:end -->\n\n## This app\n";
    const updated = applyManagedBlock(existing);
    expect(updated).not.toContain("ib:standard");
    expect(updated.split(BLOCK_START)).toHaveLength(2);
    expect(updated).toContain("## This app");
  });

  it("prepends the block when markers are missing", () => {
    expect(applyManagedBlock("# mine\n").endsWith("# mine\n")).toBe(true);
  });
});

describe("write / staleFiles", () => {
  const skillPath = (name: string) => join(".agents", "skills", name, "SKILL.md");

  it("syncs everything, then reports clean, then detects drift", () => {
    const dir = mkdtempSync(join(tmpdir(), "ft-std-"));
    expect(staleFiles(dir).length).toBeGreaterThan(0);
    write(dir);
    expect(staleFiles(dir)).toEqual([]);

    writeFileSync(join(dir, skillPath("ft-ui")), "edited");
    expect(staleFiles(dir)).toEqual([skillPath("ft-ui")]);
  });

  it("writes skills only under .agents/skills", () => {
    const dir = mkdtempSync(join(tmpdir(), "ft-std-"));
    write(dir);
    expect(readdirSync(dir).sort()).toEqual([".agents", "AGENTS.md"]);
    expect(readdirSync(join(dir, ".agents", "skills")).sort()).toEqual([
      "ft-feature",
      "ft-toolkit",
      "ft-ui",
    ]);
  });

  describe("legacy files", () => {
    const legacyPaths = [
      ...["ui", "feature", "toolkit"].flatMap((name) => [
        ...[`ft-${name}`, `ib-${name}`].flatMap((skill) => [
          join(".claude", "skills", skill, "SKILL.md"),
          join(".cursor", "skills", skill, "SKILL.md"),
          join(".cursor", "rules", `${skill}.mdc`),
        ]),
        join(".agents", "skills", `ib-${name}`, "SKILL.md"),
      ]),
    ];

    function legacyApp(extra: Record<string, string> = {}): string {
      const dir = mkdtempSync(join(tmpdir(), "ft-legacy-"));
      write(dir);
      for (const path of [...legacyPaths, ...Object.keys(extra)]) {
        mkdirSync(join(dir, path, ".."), { recursive: true });
        writeFileSync(join(dir, path), extra[path] ?? "old");
      }
      return dir;
    }

    it("reports them as stale", () => {
      expect(staleFiles(legacyApp()).sort()).toEqual([...legacyPaths].sort());
    });

    it("removes exactly them and the directories they leave empty", () => {
      const dir = legacyApp();
      expect(write(dir).sort()).toEqual([...legacyPaths].sort());
      expect(staleFiles(dir)).toEqual([]);
      expect(existsSync(join(dir, ".claude"))).toBe(false);
      expect(existsSync(join(dir, ".cursor"))).toBe(false);
      expect(readdirSync(join(dir, ".agents", "skills")).sort()).toEqual([
        "ft-feature",
        "ft-toolkit",
        "ft-ui",
      ]);
    });

    it("moves the pre-rename spacing baseline to its new name", () => {
      const dir = legacyApp({ ".ib-spacing-baseline": "1 src/old.tsx\n" });
      expect(staleFiles(dir)).toContain(".ib-spacing-baseline");
      write(dir);
      expect(existsSync(join(dir, ".ib-spacing-baseline"))).toBe(false);
      expect(readFileSync(join(dir, ".ft-spacing-baseline"), "utf8")).toBe("1 src/old.tsx\n");
      expect(staleFiles(dir)).toEqual([]);
    });

    it("keeps user files and the directories that hold them", () => {
      const mine = {
        [join(".claude", "skills", "mine", "SKILL.md")]: "mine",
        [join(".cursor", "rules", "mine.mdc")]: "mine",
        [join(".claude", "CLAUDE.md")]: "@AGENTS.md",
      };
      const dir = legacyApp(mine);
      write(dir);
      for (const path of Object.keys(mine)) expect(existsSync(join(dir, path))).toBe(true);
      expect(existsSync(join(dir, ".claude", "skills", "ft-ui"))).toBe(false);
      expect(existsSync(join(dir, ".cursor", "skills"))).toBe(false);
    });
  });
});

describe("claudeFilesIgnoringAgents", () => {
  function app(files: Record<string, string>): string {
    const dir = mkdtempSync(join(tmpdir(), "ft-claude-"));
    for (const [path, contents] of Object.entries(files)) {
      mkdirSync(join(dir, path, ".."), { recursive: true });
      writeFileSync(join(dir, path), contents);
    }
    return dir;
  }

  it("is empty without CLAUDE files", () => {
    expect(claudeFilesIgnoringAgents(app({ "AGENTS.md": "x" }))).toEqual([]);
  });

  it("accepts CLAUDE files that import AGENTS.md", () => {
    const dir = app({ "CLAUDE.md": "# Claude\n@AGENTS.md\n", ".claude/CLAUDE.md": "@AGENTS.md" });
    expect(claudeFilesIgnoringAgents(dir)).toEqual([]);
  });

  it("lists every CLAUDE file that lacks the import", () => {
    const dir = app({
      "CLAUDE.md": "see AGENTS.md",
      ".claude/CLAUDE.md": "@AGENTS.md",
      "CLAUDE.local.md": "mine",
    });
    expect(claudeFilesIgnoringAgents(dir)).toEqual(["CLAUDE.md", "CLAUDE.local.md"]);
  });
});

describe("template AGENTS.md", () => {
  it("has every heading a new app section has", () => {
    const headings = (path: string) =>
      readFileSync(join(PACKAGE_ROOT, path), "utf8").match(/^###? .+$/gm) ?? [];
    const template = headings("template/AGENTS.md");
    for (const heading of headings("agents/app-section.md")) {
      expect(template).toContain(heading);
    }
  });
});

describe("standard guide pointers", () => {
  it("points only at skills the package ships", () => {
    const standard = readFileSync(join(PACKAGE_ROOT, "agents", "standard.md"), "utf8");
    const referenced = [...standard.matchAll(/\.agents\/skills\/([\w-]+)\/SKILL\.md/g)].map(
      ([, name]) => name,
    );
    expect(referenced.length).toBeGreaterThan(0);
    for (const name of referenced) {
      expect(existsSync(join(PACKAGE_ROOT, "skills", name, "SKILL.md"))).toBe(true);
    }
  });
});

describe("toolkit workflow pins", () => {
  const ciPath = join(".github", "workflows", "ci.yml");
  const appWithCi = (ref: string, repo = "Fieldtrip-agency/ft-toolkit") => {
    const dir = mkdtempSync(join(tmpdir(), "ft-std-"));
    write(dir);
    mkdirSync(join(dir, ".github", "workflows"), { recursive: true });
    writeFileSync(
      join(dir, ciPath),
      `jobs:\n  verify:\n    uses: ${repo}/.github/workflows/verify.yml@${ref}\n  lint:\n    uses: actions/checkout@v6\n`,
    );
    return dir;
  };
  const ciContents = (dir: string) => readFileSync(join(dir, ciPath), "utf8");

  it("fails check on a branch ref and sync pins it to this release's tag", () => {
    const dir = appWithCi("main");
    expect(staleFiles(dir)).toEqual([ciPath]);
    expect(write(dir)).toEqual([ciPath]);
    expect(ciContents(dir)).toContain(`verify.yml@${WORKFLOW_REF}`);
    expect(ciContents(dir)).toContain("actions/checkout@v6");
    expect(staleFiles(dir)).toEqual([]);
  });

  it("passes check on an older tag, so a Renovate bump without scripts stays green", () => {
    const dir = appWithCi("standards-v0.1.0");
    expect(staleFiles(dir)).toEqual([]);
    expect(write(dir)).toEqual([ciPath]);
    expect(ciContents(dir)).toContain(`verify.yml@${WORKFLOW_REF}`);
  });

  it("moves refs from the pre-rename repo to ft-toolkit", () => {
    const dir = appWithCi("main", "Genoux/ib-toolkit");
    write(dir);
    expect(ciContents(dir)).toContain(
      `Fieldtrip-agency/ft-toolkit/.github/workflows/verify.yml@${WORKFLOW_REF}`,
    );
  });

  it("fails check on the repo's former Genoux home, even on a tag, and sync moves it", () => {
    const dir = appWithCi("standards-v0.1.0", "Genoux/ft-toolkit");
    expect(staleFiles(dir)).toEqual([ciPath]);
    write(dir);
    expect(ciContents(dir)).toContain(
      `Fieldtrip-agency/ft-toolkit/.github/workflows/verify.yml@${WORKFLOW_REF}`,
    );
    expect(staleFiles(dir)).toEqual([]);
  });

  it("ships the template pinned, so a new app passes check", () => {
    const template = readFileSync(
      join(PACKAGE_ROOT, "template", ".github", "workflows", "ci.yml"),
      "utf8",
    );
    expect(template).toContain(`verify.yml@${WORKFLOW_REF} # x-release-please-version`);
  });
});
