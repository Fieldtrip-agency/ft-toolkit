import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CircleAlert,
  CircleCheck,
  CircleHelp,
  Flag,
  ListChecks,
  Mic,
  ScanText,
  Sparkles,
} from "lucide-react";
import { IconButton } from "../../src/components/icon-button";
import { Trace, TraceStep } from "../../src/components/trace";
import {
  HOLIDAY_VIDEO_RUN,
  ON_SCREEN_TEXT,
  REVIEW_PHASES,
  SPOKEN_LINES,
} from "../lib/proof-agent-fixtures";
import { VariantGrid } from "../lib/variant-grid";

const STATUSES = ["done", "running", "pending", "error"] as const;
const SIZES = ["md", "sm"] as const;

const STATUS_EXAMPLE = {
  done: { title: REVIEW_PHASES[0].label, description: "4s" },
  running: { title: REVIEW_PHASES[1].label, description: "0:42" },
  pending: { title: REVIEW_PHASES[2].label, description: undefined },
  error: { title: "Reading on-screen text", description: "The model timed out" },
} as const;

const meta = {
  title: "Molecules/Trace",
  component: Trace,
  parameters: { layout: "padded" },
} satisfies Meta<typeof Trace>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllStates: Story = {
  render: () => (
    <VariantGrid
      rows={STATUSES}
      columns={SIZES}
      renderCell={(status, size) => (
        <Trace size={size} className="w-88">
          <TraceStep status={status} {...STATUS_EXAMPLE[status]} />
        </Trace>
      )}
    />
  ),
};

/** A run at work, as Proof reports it: what is done, what runs now, what comes next. */
export const Running: Story = {
  render: () => (
    <Trace className="max-w-xl">
      {REVIEW_PHASES.map((phase, index) => (
        <TraceStep
          key={phase.id}
          status={index < 2 ? "done" : index === 2 ? "running" : "pending"}
          title={phase.label}
          description={index === 2 ? "3 of 6 checks" : undefined}
        />
      ))}
    </Trace>
  ),
};

/** Chain of thought: one summary line that opens on the steps behind an answer. A nested Trace lines
 * its marks up under the summary's title. */
export const ChainOfThought: Story = {
  render: () => (
    <Trace size="sm" className="max-w-xl">
      <TraceStep icon={<Sparkles />} title="Reviewed in 5 steps" description="1:42" defaultOpen>
        <Trace size="sm">
          {REVIEW_PHASES.map((phase) => (
            <TraceStep key={phase.id} title={phase.label} />
          ))}
        </Trace>
      </TraceStep>
    </Trace>
  ),
};

/** Tool calls: each line names what the agent ran and what came back, and opens on the output. */
export const ToolCalls: Story = {
  render: () => (
    <Trace size="sm" className="max-w-xl">
      <TraceStep
        icon={<ScanText />}
        title="Read on-screen text"
        description={`${ON_SCREEN_TEXT.length} lines`}
        defaultOpen
      >
        <EvidenceLines lines={ON_SCREEN_TEXT} />
      </TraceStep>
      <TraceStep
        icon={<Mic />}
        title="Transcribed the voice-over"
        description={`${SPOKEN_LINES.length} lines`}
      >
        <EvidenceLines lines={SPOKEN_LINES} />
      </TraceStep>
      <TraceStep
        status="error"
        title="Matched the end card to the logo"
        description="Frame too dark to read"
      />
    </Trace>
  ),
};

function EvidenceLines({ lines }: { lines: readonly { at: string; text: string }[] }) {
  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1">
      {lines.map((line) => (
        <div key={line.at} className="contents">
          <dt className="text-muted-foreground tabular-nums">{line.at}</dt>
          <dd>{line.text}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A plan: the goal and how far along it is, over its steps. */
export const Plan: Story = {
  render: () => (
    <Trace className="max-w-xl">
      <TraceStep
        status="running"
        title={`Review ${HOLIDAY_VIDEO_RUN.assetLabel}`}
        description="2 of 5 done"
        defaultOpen
      >
        <Trace>
          {REVIEW_PHASES.map((phase, index) => (
            <TraceStep
              key={phase.id}
              status={index < 2 ? "done" : index === 2 ? "running" : "pending"}
              title={phase.label}
            />
          ))}
        </Trace>
      </TraceStep>
    </Trace>
  ),
};

const VERDICT = {
  issue: { tone: "destructive", icon: <CircleAlert />, label: "Flagged" },
  unsure: { tone: "warning", icon: <CircleHelp />, label: "Unsure" },
  pass: { tone: "success", icon: <CircleCheck />, label: "Passed" },
} as const;

/** Steps whose outcome is a status take a `tone` and their own mark, with controls at the end of the
 * line, outside the toggle. */
export const Outcomes: Story = {
  render: () => (
    <Trace className="max-w-xl">
      {(HOLIDAY_VIDEO_RUN.tabs ?? []).map((check) => {
        const finding = check.findings[0];
        const verdict = VERDICT[finding?.tier ?? "pass"];
        return (
          <TraceStep
            key={check.id}
            tone={verdict.tone}
            icon={verdict.icon}
            title={check.label}
            description={verdict.label}
            actions={
              <IconButton label="Report a problem" variant="ghost" size="icon-xs">
                <Flag />
              </IconButton>
            }
          >
            <p className="text-foreground">
              {finding?.narrative ?? check.checkRows[0]?.description}
            </p>
          </TraceStep>
        );
      })}
    </Trace>
  ),
};

export const Playground: Story = {
  args: { size: "md" },
  render: (args) => (
    <Trace {...args} className="max-w-xl">
      <TraceStep icon={<ListChecks />} title="Checked 6 rules" description="1:42" />
      <TraceStep status="running" title="Writing up results" />
    </Trace>
  ),
};
