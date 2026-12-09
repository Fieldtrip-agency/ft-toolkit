import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { ActionDialog, type ActionDialogProps } from "../../src/components/action-dialog";
import { Button } from "../../src/components/button";
import { Field, FieldDescription, FieldLabel } from "../../src/components/field";
import { Textarea } from "../../src/components/textarea";

type Scenario = "releaseRequest" | "deleteSession" | "deleteCampaign" | "withdrawRequest";

type ScenarioContent = {
  trigger: string;
  title: string;
  description: ReactNode;
  tone?: ActionDialogProps["tone"];
  confirmLabel?: string;
  pendingLabel?: string;
  resourceName?: string;
  needsReason?: boolean;
};

const SCENARIOS: Record<Scenario, ScenarioContent> = {
  // I&R, the approvals queue: releasing a decided request to its employee.
  releaseRequest: {
    trigger: "Release to share",
    title: "Release to share?",
    description: "Aisha Grant hears nothing until People releases it for the conversation.",
    confirmLabel: "Release to share",
    pendingLabel: "Releasing…",
  },
  // Proof, features/sessions/components/_components/session-list-item.tsx
  deleteSession: {
    trigger: "Delete session",
    tone: "destructive",
    title: "Delete session?",
    description: "This will remove the session, uploaded assets, and all review results.",
  },
  // Pool, features/projects/components/project-list.tsx
  deleteCampaign: {
    trigger: "Delete campaign",
    tone: "destructive",
    title: "Delete campaign?",
    description: (
      <>
        This will permanently delete <b>Holiday gifting UGC</b> and all its collaborations,
        submissions, and assets. This action cannot be undone.
      </>
    ),
    resourceName: "Holiday gifting UGC",
  },
  // I&R, features/requests/components/withdraw-dialog.tsx
  withdrawRequest: {
    trigger: "Withdraw",
    tone: "destructive",
    title: "Withdraw request",
    description: "The increase for Aisha Grant stops where it is and moves to Closed.",
    confirmLabel: "Withdraw request",
    pendingLabel: "Withdrawing…",
    needsReason: true,
  },
};

type DemoArgs = { scenario: Scenario; isPending: boolean; startOpen?: boolean };

function ActionDialogDemo({ scenario, isPending, startOpen = false }: DemoArgs) {
  const content = SCENARIOS[scenario];
  const [open, setOpen] = useState(startOpen);
  const [reason, setReason] = useState("");
  const shared = {
    open,
    onOpenChange: (next: boolean) => {
      if (!next) setReason("");
      setOpen(next);
    },
    title: content.title,
    description: content.description,
    tone: content.tone,
    confirmLabel: content.confirmLabel,
    pendingLabel: content.pendingLabel,
    onConfirm: () => setOpen(false),
    isPending,
    confirmDisabled: content.needsReason && reason.trim() === "",
    children: content.needsReason ? (
      <Field>
        <FieldLabel htmlFor="withdraw-reason">Reason</FieldLabel>
        <Textarea
          id="withdraw-reason"
          rows={4}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          aria-describedby="withdraw-reason-hint"
        />
        <FieldDescription id="withdraw-reason-hint">The employee never sees this.</FieldDescription>
      </Field>
    ) : null,
  } satisfies Partial<ActionDialogProps>;
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {content.trigger}
      </Button>
      {content.resourceName ? (
        <ActionDialog {...shared} variant="typed" resourceName={content.resourceName} />
      ) : (
        <ActionDialog {...shared} />
      )}
    </>
  );
}

const meta = {
  title: "Organisms/ActionDialog",
  args: { scenario: "releaseRequest", isPending: false },
  argTypes: {
    scenario: { control: "inline-radio", options: Object.keys(SCENARIOS) },
  },
  render: (args) => <ActionDialogDemo {...args} />,
} satisfies Meta<DemoArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** I&R's Release to share: a plain question with its action. */
export const AllStates: Story = { args: { startOpen: true } };

/** Proof's Delete session: the same dialog with `tone="destructive"`. */
export const Destructive: Story = { args: { scenario: "deleteSession", startOpen: true } };

export const Closed: Story = {};

/** Pool's Delete campaign: the reader types the phrase before Delete turns on. */
export const Typed: Story = { args: { scenario: "deleteCampaign", startOpen: true } };

/** I&R's Withdraw request: the required reason goes in as children; confirmDisabled keeps confirm off until it is filled. */
export const WithReason: Story = { args: { scenario: "withdrawRequest", startOpen: true } };

/** Confirm never closes the dialog itself; while pending it stays open with the pending label. */
export const Pending: Story = {
  args: { scenario: "withdrawRequest", isPending: true, startOpen: true },
};
