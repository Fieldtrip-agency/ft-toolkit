import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { Reasoning } from "../../src/components/reasoning";
import { DISCLAIMER_REASONING } from "../lib/proof-agent-fixtures";

const meta = {
  title: "Molecules/Reasoning",
  component: Reasoning,
  parameters: { layout: "padded" },
  args: { children: DISCLAIMER_REASONING },
} satisfies Meta<typeof Reasoning>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllStates: Story = {
  render: (args) => (
    <div className="flex max-w-xl flex-col gap-6">
      <Reasoning {...args} status="running" />
      <Reasoning {...args} status="done" duration={12} />
      <Reasoning {...args} status="done" duration={12} defaultOpen />
    </div>
  ),
};

/** Thinking streams in open, then folds to "Thought for 6s" when the answer starts. */
export const Streaming: Story = {
  render: function StreamingStory(args) {
    const words = DISCLAIMER_REASONING.split(" ");
    const [shown, setShown] = useState(0);
    useEffect(() => {
      if (shown >= words.length) return;
      const timer = window.setTimeout(() => setShown(shown + 1), 70);
      return () => window.clearTimeout(timer);
    }, [shown, words.length]);
    const done = shown >= words.length;
    return (
      <div className="max-w-xl">
        <Reasoning {...args} status={done ? "done" : "running"} duration={6}>
          {words.slice(0, shown).join(" ")}
        </Reasoning>
      </div>
    );
  },
};

export const Playground: Story = { args: { status: "done", duration: 12 } };
