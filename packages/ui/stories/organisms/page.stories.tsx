import type { Meta, StoryObj } from "@storybook/react-vite";
import { Download, Plus } from "lucide-react";
import { useState } from "react";
import { AppShellTitle } from "../../src/components/app-shell";
import { Avatar, AvatarFallback, AvatarImage } from "../../src/components/avatar";
import { Button } from "../../src/components/button";
import { Card, CardDescription, CardHeader, CardTitle } from "../../src/components/card";
import { DataTable } from "../../src/components/data-table";
import { DataTableShell } from "../../src/components/data-table-shell";
import { EmptyState } from "../../src/components/empty-state";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "../../src/components/field";
import { Input } from "../../src/components/input";
import { Grid, Inline } from "../../src/components/layout";
import { Meter } from "../../src/components/meter";
import {
  Page,
  PageBackLink,
  PageHeader,
  PagePager,
  PageSection,
  PageToolbar,
} from "../../src/components/page";
import { SearchInput } from "../../src/components/search-input";
import { Stat, StatDelta, StatLabel, StatMeta, StatValue } from "../../src/components/stat";
import { Textarea } from "../../src/components/textarea";
import {
  COLLABORATION_TOTAL,
  COLLABORATIONS,
  CollaborationsTable,
  CollaborationsToolbar,
  collaborationRows,
} from "../lib/app-fixtures";
import { CREATORS } from "../lib/creator-fixtures";
import { COMPACT_CREATOR_COLUMNS, CreatorsNoResults, LoadError } from "../lib/creator-table";
import { CreatorDetail } from "../lib/patterns";
import { RatingBadge } from "../lib/pool-display";
import { CREATOR_PROFILE, CREATOR_TOTAL, photoUrl } from "../lib/pool-fixtures";

// The page patterns of the ft-ui skill, one story each. Apps copy the composition, not the data.

const meta = {
  title: "Organisms/Page",
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "desktop", isRotated: false } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const creator = CREATOR_PROFILE;
const DESCRIPTION = `${creator.country} · ${creator.languages.join(", ")}`;
const BACK = <PageBackLink href="#database">Database</PageBackLink>;
const META = (
  <>
    <RatingBadge rating={creator.overallRating} />
    <span className="text-sm text-subtle-foreground">
      {creator.closedCollaborations.length} collaborations
    </span>
  </>
);
const MEDIA = (
  <Avatar size="xl">
    <AvatarImage src={photoUrl(creator.photoSeed, 160)} alt="" />
    <AvatarFallback>JR</AvatarFallback>
  </Avatar>
);

function Pager({ start = 2 }: { start?: number }) {
  const [position, setPosition] = useState(start);
  return (
    <PagePager
      aria-label="Database"
      position={position}
      total={CREATOR_TOTAL}
      previousLabel="Previous creator"
      nextLabel="Next creator"
      onPrevious={() => setPosition((current) => current - 1)}
      onNext={() => setPosition((current) => current + 1)}
    />
  );
}

const ACTIONS = (
  <Button variant="outline" size="sm">
    <Plus />
    Add to campaign
  </Button>
);

/** Every PageHeader slot, one added per row (title, description, actions, back, meta, pager, media), then PageSection and PageToolbar. */
export const AllStates: Story = {
  render: () => (
    <Page className="gap-14">
      <PageHeader title={creator.fullName} />
      <PageHeader title={creator.fullName} description={DESCRIPTION} />
      <PageHeader title={creator.fullName} description={DESCRIPTION} actions={ACTIONS} />
      <PageHeader
        back={BACK}
        title={creator.fullName}
        description={DESCRIPTION}
        actions={ACTIONS}
      />
      <PageHeader
        back={BACK}
        title={creator.fullName}
        description={DESCRIPTION}
        meta={META}
        actions={ACTIONS}
      />
      <PageHeader
        back={BACK}
        pager={<Pager />}
        title={creator.fullName}
        description={DESCRIPTION}
        actions={ACTIONS}
      />
      <PageHeader
        back={BACK}
        pager={<Pager start={1} />}
        media={MEDIA}
        title={creator.fullName}
        description={DESCRIPTION}
        actions={ACTIONS}
      />
      <PageSection title="Collaborations" />
      <PageSection title="Collaborations" description="Closed on a campaign." />
      <PageSection
        title="Collaborations"
        description="Closed on a campaign."
        actions={
          <Button variant="outline" size="sm">
            <Plus />
            Add
          </Button>
        }
      >
        <PageToolbar>
          <SearchInput
            value=""
            onChange={() => undefined}
            placeholder="Search collaborations"
            className="w-full sm:max-w-64"
          />
          <Button variant="outline" className="ml-auto">
            <Download />
            Export
          </Button>
        </PageToolbar>
      </PageSection>
    </Page>
  ),
};

/** A long list: the toolbar sticks to the top of the scrolling area so search and filters stay in reach. */
export const ListPage: Story = {
  render: () => (
    <div className="h-svh overflow-y-auto">
      <Page>
        <PageHeader
          title="Collaborations"
          description={`${COLLABORATION_TOTAL} closed collaborations`}
        />
        <CollaborationsToolbar sticky />
        <CollaborationsTable rows={collaborationRows(3)} />
      </Page>
    </div>
  ),
};

/** A list with nothing in it yet: the page grows to the shell's height and the empty state fills the
 * room under the header, frameless on the page background, the message centred in it.
 * Shown in a full-height frame standing in for the shell content. */
export const EmptyListPage: Story = {
  render: () => (
    <div className="flex h-svh flex-col">
      <Page>
        <PageHeader title="Clients" />
        <EmptyState
          title="No clients yet"
          description="Create a client to start adding campaigns."
          action={{
            label: "Create client",
            icon: Plus,
            variant: "default",
            onClick: () => undefined,
          }}
        />
      </Page>
    </div>
  ),
};

/** A record's detail page: `DetailLayout variant="ruled" asidePosition="start"`, a 320px info column
 * ruled off on the left with who it is, then the facts as `DescriptionList layout="stacked"`, a grid
 * of short facts rather than one per line. Beside it a `Page size="full"` holds a `PageSection` per
 * group of related records. */
export const DetailPage: Story = {
  render: () => (
    <div className="flex h-svh flex-col">
      <CreatorDetail />
    </div>
  ),
};

/** The detail page while the record loads: skeletons at the loaded shape, the info column and the
 * related table, so nothing shifts when the data lands. */
export const DetailPageLoading: Story = {
  render: () => (
    <div className="flex h-svh flex-col">
      <CreatorDetail loading />
    </div>
  ),
};

type ListState = "loading" | "noResults" | "error";

/** A list page in one of its states: the header and toolbar stay, the table holds the state. */
function CreatorsListPage({ state }: { state: ListState }) {
  return (
    <div className="flex h-svh flex-col">
      <Page>
        <PageHeader title="Creators" description={`${CREATORS.length} creators`} />
        <PageToolbar>
          <SearchInput
            value={state === "noResults" ? "Glossier" : ""}
            onChange={() => undefined}
            placeholder="Search creators"
            className="w-full sm:max-w-64"
          />
        </PageToolbar>
        <DataTableShell>
          <DataTable
            columns={COMPACT_CREATOR_COLUMNS}
            data={[]}
            isLoading={state === "loading"}
            empty={<CreatorsNoResults onClear={() => undefined} />}
            error={state === "error" ? <LoadError onRetry={() => undefined} /> : undefined}
          />
        </DataTableShell>
      </Page>
    </div>
  );
}

/** A list page loading: the header and toolbar render at once, skeleton rows in the table. */
export const ListPageLoading: Story = { render: () => <CreatorsListPage state="loading" /> };

/** A search that matches nothing: the message replaces the table, headers included, with a way to
 * clear the filters, never a create action. */
export const ListPageNoResults: Story = { render: () => <CreatorsListPage state="noResults" /> };

/** A failed load: the message replaces the table with a way to retry. */
export const ListPageError: Story = { render: () => <CreatorsListPage state="error" /> };

/** `size="narrow"`: the page title steps down to title-sm, so its sections step down to heading (24px). */
export const FormPage: Story = {
  render: () => (
    <Page size="narrow">
      <PageHeader title="Workspace" description="How your workspace appears to clients." />
      <PageSection title="Profile" description="Shown on every shared link.">
        <Card>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="workspace-name">Name</FieldLabel>
              <Input id="workspace-name" defaultValue="inBeat" />
            </Field>
            <Field>
              <FieldLabel htmlFor="workspace-about">About</FieldLabel>
              <Textarea
                id="workspace-about"
                defaultValue="Micro-influencer marketing for consumer brands."
              />
              <FieldDescription>One or two sentences.</FieldDescription>
            </Field>
          </FieldGroup>
          <Inline justify="end">
            <Button size="sm">Save</Button>
          </Inline>
        </Card>
      </PageSection>
    </Page>
  ),
};

/** A bento row on `Grid cols={4}`: each figure a Card with a Stat; the hero figure's Card spans two columns from md. */
export const OverviewPage: Story = {
  render: () => (
    <Page>
      <PageHeader title="Overview" description="November across 14 campaigns · synced 2 min ago" />
      <Grid cols={4}>
        <Card solid className="md:col-span-2">
          <Stat>
            <StatLabel>Content delivered</StatLabel>
            <StatValue size="lg">1,284</StatValue>
            <StatMeta>+18% on October</StatMeta>
          </Stat>
        </Card>
        <Card>
          <Stat>
            <StatLabel>Applications</StatLabel>
            <StatValue>128</StatValue>
            <StatMeta>
              <StatDelta value="32" direction="up" /> this week
            </StatMeta>
          </Stat>
        </Card>
        <Card>
          <Stat>
            <StatLabel>Spent</StatLabel>
            <StatValue>$12,400</StatValue>
            <StatMeta>of $20,000 budget</StatMeta>
          </Stat>
          <Meter value={62} fill aria-label="Budget spent" />
        </Card>
      </Grid>
      <PageSection title="Recent collaborations" description="Closed in the last 30 days.">
        <CollaborationsTable rows={COLLABORATIONS.slice(0, 4)} />
      </PageSection>
    </Page>
  ),
};

/** `size="centered"`: sign-in, waiting, 404 and maintenance. A narrow full-height column in the middle of the screen, with quiet links pinned to the bottom by `footer`. */
export const CenteredPage: Story = {
  render: () => (
    <Page
      asChild
      size="centered"
      footer={
        <span className="text-sm text-subtle-foreground">© 2026 Fieldtrip · Help · Privacy</span>
      }
    >
      <main>
        <AppShellTitle>Proof</AppShellTitle>
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>Use your inbeat.agency account.</CardDescription>
          </CardHeader>
          <Button variant="outline">Continue with Google</Button>
        </Card>
      </main>
    </Page>
  ),
};

/** Without a footer the content sits in the exact middle. */
export const CenteredWithoutFooter: Story = {
  render: () => (
    <Page asChild size="centered">
      <main>
        <EmptyState
          size="page"
          title="Page not found"
          description="The link may be out of date or mistyped."
          action={{ label: "Go to Impact & Recognition", href: "#home", variant: "default" }}
        />
      </main>
    </Page>
  ),
};

/** `frame`: a full-screen flow outside the shell (a wizard, sign-in, an error or maintenance page) sits on the same white panel inside the grey canvas. */
export const FramedPage: Story = {
  render: () => (
    <Page asChild size="centered" frame>
      <main>
        <EmptyState
          size="page"
          title="Page not found"
          description="The link may be out of date or mistyped."
          action={{ label: "Go to Impact & Recognition", href: "#home", variant: "default" }}
        />
      </main>
    </Page>
  ),
};

const FILL_COLUMNS = [
  { title: "To-do", items: ["Glossier", "Oura", "Nutramax", "Liquid Death", "Athletic Brewing"] },
  { title: "In progress", items: ["Nutramax", "Athletic Brewing"] },
  { title: "Done", items: ["Oura", "Glossier", "Liquid Death"] },
];

/** `fill`: the last child takes the height left in the shell and scrolls inside itself, so a board's columns run to the bottom edge. Shown in a full-height frame standing in for the shell content. */
export const FillPage: Story = {
  render: () => (
    <div className="flex h-svh flex-col">
      <Page size="full" fill>
        <PageHeader title="Discovery" description="Sourcing requests, from backlog to done." />
        <div className="flex min-h-0 gap-3 overflow-x-auto">
          {FILL_COLUMNS.map((column) => (
            <section
              key={column.title}
              aria-label={column.title}
              className="surface-muted flex min-h-0 min-w-64 flex-1 flex-col gap-1 rounded-2xl p-1"
            >
              <h2 className="px-3 pt-3 pb-1.5 text-sm font-medium">{column.title}</h2>
              <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-1">
                {column.items.map((client) => (
                  <li key={client}>
                    <Card className="surface-card rounded-lg">
                      <CardHeader>
                        <CardTitle>{client}</CardTitle>
                        <CardDescription>Due Dec 4, 2026</CardDescription>
                      </CardHeader>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Page>
    </div>
  ),
};
