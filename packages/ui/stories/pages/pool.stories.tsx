import type { Meta, StoryObj } from "@storybook/react-vite";
import { CollaborationsPage } from "../lib/app-fixtures";
import { CreatorProfilePage } from "../lib/patterns";
import { CREATOR_PROFILE } from "../lib/pool-fixtures";
import { PoolSidebarShell } from "../lib/pool-shell";

const meta = {
  title: "Pages/Pool",
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "desktop", isRotated: false } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** A list page: the closed collaborations with search, filters, the export and their pages. */
export const Collaborations: Story = {
  render: () => (
    <PoolSidebarShell>
      <CollaborationsPage />
    </PoolSidebarShell>
  ),
};

/** A record page: Jade Rivera's profile, opened from the Database. */
export const CreatorProfile: Story = {
  render: () => (
    <PoolSidebarShell active="Database" record={CREATOR_PROFILE.fullName}>
      <CreatorProfilePage />
    </PoolSidebarShell>
  ),
};
