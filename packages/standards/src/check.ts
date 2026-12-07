import { foundationProblems } from "./foundation";
import { claudeFilesIgnoringAgents, staleFiles } from "./sync";
import {
  SPACING_BASELINE,
  spacingProblems,
  toolkitGaps,
  uiRuleProblems,
  writeSpacingBaseline,
} from "./ui-rules";

type Spacing = ReturnType<typeof spacingProblems>;

function warn(appDir: string, spacing: Spacing): void {
  if (!spacing.enforced && spacing.total > 0) {
    console.warn(
      `${spacing.total} hand-picked paddings, margins and gaps in src; ` +
        "`ft check --baseline` allows these and fails new ones",
    );
  }
  const gaps = toolkitGaps(appDir);
  if (gaps.length > 0) {
    console.warn(
      `${gaps.length} toolkit gaps composed in this app; each one generic enough for other apps ` +
        `needs a "Toolkit proposal" issue in Linear (see ft-ui):\n  ${gaps.join("\n  ")}`,
    );
  }
}

function failures(appDir: string, spacing: Spacing): { heading: string; lines: string[] }[] {
  return [
    {
      heading: "out of date with @fieldtripagency/standards, run `ft sync`:",
      lines: staleFiles(appDir),
    },
    {
      heading: "Claude Code ignores AGENTS.md when a CLAUDE.md exists; add a line `@AGENTS.md` to:",
      lines: claudeFilesIgnoringAgents(appDir),
    },
    { heading: "not on the shared foundation:", lines: foundationProblems(appDir) },
    {
      heading:
        'outside the UI rules (see "UI" in the standard; use the toolkit, or change it in ft-toolkit):',
      lines: uiRuleProblems(appDir),
    },
    {
      heading:
        "hand-picked spacing (use Stack, Inline, Grid or Item from @fieldtripagency/ui, or mark the file " +
        "`// signature-surface: <what>`):",
      lines: spacing.problems,
    },
  ];
}

export function runCheck(appDir: string, { baseline = false } = {}): number {
  if (baseline) {
    const allowed = writeSpacingBaseline(appDir);
    console.info(`wrote ${SPACING_BASELINE}: ${allowed} hand-picked spacing utilities allowed`);
  }
  const spacing = spacingProblems(appDir);
  warn(appDir, spacing);
  const failed = failures(appDir, spacing).filter(({ lines }) => lines.length > 0);
  for (const { heading, lines } of failed) console.error(`${heading}\n  ${lines.join("\n  ")}`);
  return failed.length === 0 ? 0 : 1;
}
