import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckResultGroup } from "../../src/components/check-result";
import {
  ERROR_RUN_VARIANTS,
  HOLIDAY_VIDEO_RUN,
  RUNNING_RETRY_RUN,
  SINGLE_FINDING_IMAGE_RUN,
  STALE_RULES_RUN,
  TEN_PLUS_TEN_STRESS_RUN,
  THIRTY_PLUS_FINDINGS_RUN,
  UNSURE_ONLY_TEXT_RUN,
} from "../lib/proof-agent-fixtures";
import {
  buildPassedRun,
  buildRunningRun,
  CancelledRunRow,
  ProofAssetRow,
  ProofInspectView,
  ProofSessionList,
} from "../lib/proof-run";

const meta = {
  title: "Blocks/Check results",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Vercel-build-style grouped review list (scaling to 25–100+ assets) paired with a breathable full-screen inspection modal supporting vertical 9:16 video with embedded scrubber notches, 4:5 images, and scrollable highlighted text copy.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const GroupedSessionList: Story = {
  render: () => (
    <div className="max-w-4xl">
      <ProofSessionList />
    </div>
  ),
};

export const InspectVerticalVideo: Story = {
  render: () => (
    <div className="h-[84vh] max-w-7xl">
      <ProofInspectView
        run={HOLIDAY_VIDEO_RUN}
        position="1 of 11"
        onPrevious={() => {}}
        onNext={() => {}}
      />
    </div>
  ),
};

export const InspectTenTyposTenDisclaimers: Story = {
  render: () => (
    <div className="h-[84vh] max-w-7xl">
      <ProofInspectView
        run={TEN_PLUS_TEN_STRESS_RUN}
        position="2 of 11"
        onPrevious={() => {}}
        onNext={() => {}}
      />
    </div>
  ),
};

export const InspectThirtyPlusFindings: Story = {
  render: () => (
    <div className="h-[84vh] max-w-7xl">
      <ProofInspectView
        run={THIRTY_PLUS_FINDINGS_RUN}
        position="1 of 3"
        onPrevious={() => {}}
        onNext={() => {}}
      />
    </div>
  ),
};

export const InspectImageAsset: Story = {
  render: () => (
    <div className="h-[84vh] max-w-7xl">
      <ProofInspectView
        run={SINGLE_FINDING_IMAGE_RUN}
        position="3 of 11"
        onPrevious={() => {}}
        onNext={() => {}}
      />
    </div>
  ),
};

export const InspectAnnotatedText: Story = {
  render: () => (
    <div className="h-[84vh] max-w-7xl">
      <ProofInspectView
        run={UNSURE_ONLY_TEXT_RUN}
        position="4 of 11"
        onPrevious={() => {}}
        onNext={() => {}}
      />
    </div>
  ),
};

export const InspectPassed: Story = {
  render: () => (
    <div className="h-[84vh] max-w-7xl">
      <ProofInspectView
        run={buildPassedRun()}
        position="5 of 11"
        onPrevious={() => {}}
        onNext={() => {}}
      />
    </div>
  ),
};

export const InspectOutOfDate: Story = {
  render: () => (
    <div className="h-[84vh] max-w-7xl">
      <ProofInspectView run={STALE_RULES_RUN} position="1 of 1" />
    </div>
  ),
};

export const RunningRows: Story = {
  render: () => (
    <div className="max-w-4xl">
      <CheckResultGroup title="Analysing" count={2}>
        <ProofAssetRow run={buildRunningRun()} />
        <ProofAssetRow run={RUNNING_RETRY_RUN} />
      </CheckResultGroup>
    </div>
  ),
};

export const ErrorAndCancelledRows: Story = {
  render: () => (
    <div className="flex max-w-4xl flex-col gap-5">
      <CheckResultGroup title="Errors" count={ERROR_RUN_VARIANTS.length}>
        {ERROR_RUN_VARIANTS.map((run) => (
          <ProofAssetRow key={run.id} run={run} />
        ))}
      </CheckResultGroup>
      <CancelledRunRow />
    </div>
  ),
};
