import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../../src/components/badge";
import { Page, PageHeader } from "../../src/components/page";
import { HOLIDAY_VIDEO_RUN, MY_SESSIONS } from "../lib/proof-agent-fixtures";
import { AnalyseBar, ProofSessionList } from "../lib/proof-run";
import { ProofSidebarShell } from "../lib/proof-shell";

const meta = {
  title: "Pages/Proof",
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "desktop", isRotated: false } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const SESSION = MY_SESSIONS[0];

/** 13-asset Proof session laid out like Vercel builds: breathable grouped rows (Analysing, Needs
 * revision, Errors, collapsible Passed). Clicking any completed asset opens the full-screen review
 * dialog with vertical video/image/text preview on the left and clean finding cards on the right. */
export const Session: Story = {
  render: () => (
    <ProofSidebarShell active={SESSION?.title}>
      <Page size="medium">
        <PageHeader
          title={SESSION?.title}
          meta={<Badge variant="secondary">{SESSION?.clientCode}</Badge>}
        />
        <div className="pb-6">
          <ProofSessionList />
        </div>
        <div className="pointer-events-none sticky bottom-0 z-10 bg-linear-to-t from-background from-45% to-transparent pt-12 pb-5">
          <div className="pointer-events-auto">
            <AnalyseBar />
          </div>
        </div>
      </Page>
    </ProofSidebarShell>
  ),
};

/** Same session with a vertical UGC video opened inside the full-screen review dialog. */
export const SessionDialogOpen: Story = {
  render: () => (
    <ProofSidebarShell active={SESSION?.title}>
      <Page size="medium">
        <PageHeader
          title={SESSION?.title}
          meta={<Badge variant="secondary">{SESSION?.clientCode}</Badge>}
        />
        <ProofSessionList initialOpenRunId={HOLIDAY_VIDEO_RUN.id} />
      </Page>
    </ProofSidebarShell>
  ),
};
