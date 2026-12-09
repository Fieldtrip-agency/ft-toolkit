import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Badge } from "../../src/components/badge";
import { Card, CardFooter, CardTitle } from "../../src/components/card";
import { Inline } from "../../src/components/layout";
import { Page, PageHeader, PageToolbar } from "../../src/components/page";
import { Pagination } from "../../src/components/pagination";
import {
  COLLABORATION_TOTAL,
  COLLABORATIONS,
  CollaborationsFilters,
  CollaborationsSearch,
  CollaborationsTable,
  CollaborationsToolbar,
} from "../lib/app-fixtures";
import { PoolSidebarShell } from "../lib/pool-shell";

function CollaborationsPagination({ className }: { className?: string }) {
  const [page, setPage] = useState(1);
  return (
    <Pagination
      page={page}
      pageSize={COLLABORATIONS.length}
      total={COLLABORATION_TOTAL}
      onPageChange={setPage}
      className={className}
    />
  );
}

function CountBadge() {
  return (
    <Badge variant="secondary" size="sm">
      {COLLABORATION_TOTAL}
    </Badge>
  );
}

/** Today: the toolbar sits loose on the page above the table. */
function CurrentLayout() {
  return (
    <Page>
      <PageHeader
        title="Collaborations"
        description={`${COLLABORATION_TOTAL} closed collaborations`}
      />
      <CollaborationsToolbar sticky />
      <CollaborationsTable rows={COLLABORATIONS} />
    </Page>
  );
}

/** The table, its title, count, search, filters and pagination in one card. The search and filters
 * share the title's row while it has room and wrap under it when it runs out. */
function TableCardLayout() {
  return (
    <Page>
      <PageHeader title="Collaborations" />
      <Card>
        <Inline gap="md" justify="between">
          <CardTitle className="flex items-center gap-2">
            All collaborations
            <CountBadge />
          </CardTitle>
          <Inline>
            <CollaborationsSearch className="grow basis-56" />
            <CollaborationsFilters className="flex-wrap" />
          </Inline>
        </Inline>
        <CollaborationsTable rows={COLLABORATIONS} />
        <CardFooter>
          <CollaborationsPagination className="w-full" />
        </CardFooter>
      </Card>
    </Page>
  );
}

/** Untitled UI's user management, with Pool's data: a page header with its purpose, a section title with a quiet count, search and filters on its row, an unframed table and pagination under it. */
function FloatingTableLayout() {
  return (
    <Page>
      <PageHeader
        title="Collaborations"
        description="Closed collaborations, with their grading and what was paid."
      />
      <PageToolbar>
        <h2 className="text-heading">
          All collaborations{" "}
          <span className="font-normal text-subtle-foreground">{COLLABORATION_TOTAL}</span>
        </h2>
        <CollaborationsSearch className="w-72 sm:ml-auto" />
        <CollaborationsFilters />
      </PageToolbar>
      <CollaborationsTable rows={COLLABORATIONS} />
      <CollaborationsPagination />
    </Page>
  );
}

const meta = {
  title: "Explorations/List page",
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "desktop", isRotated: false } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Current: Story = {
  render: () => (
    <PoolSidebarShell variant="inset">
      <CurrentLayout />
    </PoolSidebarShell>
  ),
};

export const TableCard: Story = {
  render: () => (
    <PoolSidebarShell variant="inset">
      <TableCardLayout />
    </PoolSidebarShell>
  ),
};

/** shadcn's dashboard-01 shell: an inset panel beside an 18rem sidebar. */
export const FloatingTable: Story = {
  render: () => (
    <PoolSidebarShell variant="inset" sidebarWidth="18rem">
      <FloatingTableLayout />
    </PoolSidebarShell>
  ),
};

/** shadcn's sidebar-04 block: the sidebar a floating card 19rem wide, the content straight on the page under a plain header. */
export const FloatingTableFloatingSidebar: Story = {
  render: () => (
    <PoolSidebarShell variant="floating" headerVariant="plain" sidebarWidth="19rem">
      <FloatingTableLayout />
    </PoolSidebarShell>
  ),
};
