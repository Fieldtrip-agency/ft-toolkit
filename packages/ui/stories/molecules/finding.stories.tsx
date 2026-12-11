import type { Meta, StoryObj } from "@storybook/react-vite";
import { Flag, Play } from "lucide-react";
import { useState } from "react";
import { Badge } from "../../src/components/badge";
import { Button } from "../../src/components/button";
import {
  AnnotatedText,
  CheckStatusList,
  CheckStatusRow,
  FindingCard,
  FindingDiff,
  FindingFacts,
  FindingFilterBar,
  FindingNote,
  FindingRuleText,
} from "../../src/components/finding";

const SAMPLE_COPY = `Meet the ring that keeps up with every part of your day.

0ura Membership unlocks daily readiness, sleep stages, and personalized recovery insights straight from your finger.

Honestly, after a month of wearing it, it's become my favourite everyday sleep and recovery tool — lightweight titanium, week-long battery, and zero screen distractions.

Oura Ring is not a medical device and is not intended to diagnose, treat, cure, or prevent any disease.`;

const meta = {
  title: "Molecules/Finding",
  component: FindingCard,
  parameters: { layout: "padded" },
} satisfies Meta<typeof FindingCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const BreathableCards: Story = {
  args: { title: "Typo in on-screen caption" },
  render: () => {
    const [filter, setFilter] = useState("all");
    const [selectedId, setSelectedId] = useState("f1");

    return (
      <div className="surface-muted flex max-w-2xl flex-col gap-4 rounded-3xl p-6">
        <FindingFilterBar
          items={[
            { id: "all", label: "All", count: 3 },
            { id: "typos", label: "Typos", count: 1 },
            { id: "rules", label: "Custom rules", count: 2 },
          ]}
          value={filter}
          onValueChange={setFilter}
        />

        <FindingCard
          tone="destructive"
          title="Typo in on-screen caption"
          preview="“you’re” → “your”"
          location={
            <Badge variant="secondary" size="sm">
              <Play />
              0:04
            </Badge>
          }
          selected={selectedId === "f1"}
          onSelect={() => setSelectedId("f1")}
        >
          <p className="text-sm text-foreground text-pretty">
            “you’re” should be the possessive “your”.
          </p>
          <FindingDiff
            before="Track you’re sleep, not just your steps"
            after="Track your sleep, not just your steps"
          />
          <div>
            <Button variant="secondary" size="sm">
              <Flag />
              Report a problem
            </Button>
          </div>
        </FindingCard>

        <FindingCard
          tone="warning"
          title="Wordmark on screen for under 2 seconds"
          preview="Shown for ~1.5s before cut"
          location={
            <Badge variant="secondary" size="sm">
              <Play />
              0:28
            </Badge>
          }
          selected={selectedId === "f2"}
          onSelect={() => setSelectedId("f2")}
        >
          <FindingNote>A second, closer look at this moment did not confirm it.</FindingNote>
          <FindingFacts
            items={[
              {
                label: "Custom rule",
                value: (
                  <FindingRuleText text="The primary wordmark must remain on screen for at least two full seconds in the final frame, centred over a plain uncluttered background with clear contrast against all corner overlays." />
                ),
              },
            ]}
          />
        </FindingCard>
      </div>
    );
  },
};

export const AnnotatedCopyCanvas: Story = {
  args: { title: "Annotated copy" },
  render: () => {
    const [activeId, setActiveId] = useState("a1");
    return (
      <div className="surface-muted max-w-xl rounded-3xl p-6">
        <AnnotatedText
          label="Holiday ad caption copy"
          text={SAMPLE_COPY}
          annotations={[
            { id: "a1", quote: "0ura Membership", tone: "warning" },
            { id: "a2", quote: "recovery tool", tone: "destructive" },
          ]}
          activeId={activeId}
          onSelect={setActiveId}
        />
      </div>
    );
  },
};

export const PassedChecks: Story = {
  args: { title: "Passed checks" },
  render: () => (
    <div className="surface-muted max-w-xl rounded-3xl p-6">
      <CheckStatusList>
        <CheckStatusRow title="Typos" description="No issues were found." />
        <CheckStatusRow
          title="Disclaimers"
          description="Required legal text confirmed on screen."
        />
        <CheckStatusRow title="Video quality" description="1080×1920, steady exposure." />
      </CheckStatusList>
    </div>
  ),
};
