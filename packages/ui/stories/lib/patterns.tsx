import type { ColumnDef } from "@tanstack/react-table";
import { Ban, Pencil, Play, Plus, Share2 } from "lucide-react";
import { Badge } from "../../src/components/badge";
import { Card, CardGroup, CardTitle } from "../../src/components/card";
import {
  CollapsibleBody,
  CollapsibleHeader,
  CollapsibleSection,
} from "../../src/components/collapsible-section";
import { DataTable } from "../../src/components/data-table";
import { DataTableShell } from "../../src/components/data-table-shell";
import { DescriptionItem, DescriptionList } from "../../src/components/description-list";
import { DetailLayout } from "../../src/components/detail-layout";
import { Grid, Inline, Stack } from "../../src/components/layout";
import { MediaFrame } from "../../src/components/media-frame";
import { Page, PageActions, PageHeader, PageSection } from "../../src/components/page";
import { PersonAvatar, PersonIdentity } from "../../src/components/person-identity";
import { Skeleton } from "../../src/components/skeleton";
import { Stat, StatLabel, StatMeta, StatValue } from "../../src/components/stat";
import { cn } from "../../src/lib/utils";
import { formatShortDate } from "./creator-cells";
import { capitalize, RATING_COLOR, RatingBadge, TablePlaceholder } from "./pool-display";
import {
  type ClosedCollaboration,
  CREATOR_PROFILE,
  type CreatorProfile,
  formatMoney,
  photoUrl,
} from "./pool-fixtures";

// Generic patterns built only from toolkit components, filled with real app data shapes.

function TagList({ tags }: { tags: string[] }) {
  return (
    <Inline gap="xs">
      {tags.map((tag) => (
        <Badge key={tag} variant="secondary">
          {tag}
        </Badge>
      ))}
    </Inline>
  );
}

/** A record's info column: who it is, then its facts as a stacked description list. */
export function CreatorInfo({ creator = CREATOR_PROFILE }: { creator?: CreatorProfile }) {
  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <PersonAvatar
          name={creator.fullName}
          imageUrl={photoUrl(creator.photoSeed, 160)}
          size="xl"
        />
        <Stack gap="xs">
          <p className="text-heading">{creator.fullName}</p>
          <RatingBadge rating={creator.overallRating} />
        </Stack>
      </Stack>
      <DescriptionList layout="stacked">
        <DescriptionItem label="Country">{creator.country}</DescriptionItem>
        <DescriptionItem label="Languages">{creator.languages.join(", ")}</DescriptionItem>
        <DescriptionItem label="Age">{creator.age} years old</DescriptionItem>
        <DescriptionItem label="Gender">{creator.genderIdentity}</DescriptionItem>
        <DescriptionItem label="Rate">
          {formatMoney(creator.rateRange.min)} to {formatMoney(creator.rateRange.max)}
        </DescriptionItem>
      </DescriptionList>
      <DescriptionList layout="stacked">
        <DescriptionItem label="UGC categories" wide>
          <TagList tags={creator.ugcCategories} />
        </DescriptionItem>
        <DescriptionItem label="Content formats" wide>
          <TagList tags={creator.contentFormats} />
        </DescriptionItem>
      </DescriptionList>
    </Stack>
  );
}

/** The info column while the record loads, at the loaded column's shape. */
function CreatorInfoSkeleton() {
  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Skeleton className="size-14 rounded-full" />
        <Stack gap="xs">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </Stack>
      </Stack>
      <Grid cols={2} phoneCols={2} gap="md">
        {["country", "languages", "age", "gender", "rate"].map((field) => (
          <Stack key={field} gap="xs">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-5 w-24" />
          </Stack>
        ))}
      </Grid>
    </Stack>
  );
}

const COLLABORATION_COLUMNS: ColumnDef<ClosedCollaboration>[] = [
  {
    accessorKey: "projectName",
    header: "Campaign",
    cell: ({ row }) => <span className="font-medium">{row.original.projectName}</span>,
  },
  { accessorKey: "clientName", header: "Client" },
  {
    accessorKey: "totalPaid",
    header: "Total paid",
    cell: ({ row }) =>
      row.original.totalPaid ? formatMoney(row.original.totalPaid) : <TablePlaceholder />,
    meta: { numeric: true },
  },
  {
    accessorKey: "piecesOfContent",
    header: "Pieces",
    cell: ({ row }) => row.original.piecesOfContent ?? <TablePlaceholder />,
  },
  {
    accessorKey: "closedAt",
    header: "Closed",
    cell: ({ row }) => <span className="text-muted-foreground">{row.original.closedAt}</span>,
  },
  {
    id: "closedBy",
    header: "Closed by",
    cell: ({ row }) =>
      row.original.closedBy ? (
        <PersonIdentity
          name={row.original.closedBy.name}
          imageUrl={row.original.closedBy.imageUrl}
        />
      ) : (
        <TablePlaceholder />
      ),
  },
];

/** A record's related list: a titled section with a count over a data table. */
function CollaborationsSection({
  collaborations = CREATOR_PROFILE.closedCollaborations,
  loading = false,
}: {
  collaborations?: ClosedCollaboration[];
  loading?: boolean;
}) {
  const count = collaborations.length;
  return (
    <PageSection
      title="Collaborations"
      meta={loading ? undefined : `${count} ${count === 1 ? "collaboration" : "collaborations"}`}
    >
      <DataTableShell>
        <DataTable
          columns={COLLABORATION_COLUMNS}
          data={loading ? [] : collaborations}
          isLoading={loading}
          loadingRowCount={3}
          emptyMessage="No closed collaborations yet."
        />
      </DataTableShell>
    </PageSection>
  );
}

/** A record's detail page with a ruled info column on the left: `DetailLayout variant="ruled"`
 * around a `Page`, each side scrolling on its own. `loading` shows skeletons at the loaded shape. */
export function CreatorDetail({
  creator = CREATOR_PROFILE,
  loading = false,
}: {
  creator?: CreatorProfile;
  loading?: boolean;
}) {
  return (
    <DetailLayout
      variant="ruled"
      asidePosition="start"
      aside={
        <aside aria-label="Creator info" aria-busy={loading || undefined}>
          {loading ? <CreatorInfoSkeleton /> : <CreatorInfo creator={creator} />}
        </aside>
      }
    >
      <Page size="full" className="flex-1">
        <CollaborationsSection collaborations={creator.closedCollaborations} loading={loading} />
      </Page>
    </DetailLayout>
  );
}

const formatRange = ({ min, max }: { min: number; max: number }) =>
  `${formatMoney(min)}–${formatMoney(max)}`;

/** A portfolio video: its poster in a rounded frame and a play disc that fills with ink on hover. */
export function PortfolioVideo({
  video,
  className,
}: {
  video: CreatorProfile["portfolio"][number];
  className?: string;
}) {
  return (
    <a
      href={`#${video.id}`}
      className={cn(
        "group relative block rounded-lg outline-none focus-visible:focus-ring",
        className,
      )}
    >
      <MediaFrame aspect="9/16" src={photoUrl(video.seed)} alt={video.filename} />
      <span
        aria-hidden
        className="absolute bottom-3 left-3 flex size-9 items-center justify-center rounded-full bg-card text-foreground transition-[color,background-color] duration-(--duration-fast) ease-out-expo group-hover:bg-primary group-hover:text-primary-foreground [&_svg]:size-4"
      >
        <Play />
      </span>
    </a>
  );
}

/** One closed collaboration, as on a creator's profile: what was paid, how much was delivered and who
 * logged it, then each grade as a tile in its rating's colour, then the review notes. */
export function CollaborationTiles({ collaboration }: { collaboration: ClosedCollaboration }) {
  const { totalPaid, piecesOfContent, closedBy, ratings, reviewNotes } = collaboration;
  return (
    <Stack gap="sm">
      <Grid cols={3} gap="sm">
        <Card>
          <Stat>
            <StatLabel>Total paid</StatLabel>
            <StatValue size="sm">
              {totalPaid ? formatMoney(totalPaid) : <TablePlaceholder />}
            </StatValue>
          </Stat>
        </Card>
        <Card>
          <Stat>
            <StatLabel>Pieces of content</StatLabel>
            <StatValue size="sm">{piecesOfContent ?? <TablePlaceholder />}</StatValue>
          </Stat>
        </Card>
        <Card>
          <Stat>
            <StatLabel>Logged by</StatLabel>
            {closedBy ? (
              <PersonIdentity size="md" name={closedBy.name} imageUrl={closedBy.imageUrl} />
            ) : (
              <TablePlaceholder />
            )}
          </Stat>
        </Card>
        {Object.entries(ratings ?? {}).map(([quality, rating]) => (
          <Card key={quality} color={RATING_COLOR[rating]}>
            <Stat>
              <StatLabel>{capitalize(quality)}</StatLabel>
              <span className="text-heading">{capitalize(rating)}</span>
            </Stat>
          </Card>
        ))}
      </Grid>
      {reviewNotes ? (
        <Card>
          <Stat>
            <StatLabel>Review notes</StatLabel>
            <p className="text-base text-pretty">{reviewNotes}</p>
          </Stat>
        </Card>
      ) : null}
    </Stack>
  );
}

const TAG_GROUPS = [
  ["UGC categories", "ugcCategories"],
  ["Content formats", "contentFormats"],
  ["Brand interests", "brandInterests"],
  ["Worked on", "workedOn"],
] as const;

/** Pool's creator profile: who it is and the page's actions, the rate beside Pool's own estimate, the facts and tags in cards on the left, the portfolio and each closed collaboration on the right. */
export function CreatorProfilePage({ creator = CREATOR_PROFILE }: { creator?: CreatorProfile }) {
  const { portfolio, closedCollaborations } = creator;
  return (
    <Page>
      <PageHeader
        media={
          <PersonAvatar
            name={creator.fullName}
            imageUrl={photoUrl(creator.photoSeed, 160)}
            size="xl"
          />
        }
        title={creator.fullName}
        description={creator.email}
        meta={<RatingBadge rating={creator.overallRating} />}
        actions={
          <PageActions
            items={[
              { label: "Share", icon: <Share2 />, onSelect: () => {} },
              { label: "Add to campaign", icon: <Plus />, onSelect: () => {} },
              { label: "Edit profile", icon: <Pencil />, primary: true, onSelect: () => {} },
              {
                label: "Blacklist",
                icon: <Ban />,
                destructive: true,
                overflow: "always",
                onSelect: () => {},
              },
            ]}
          />
        }
      />
      <div className="grid items-start gap-6 lg:grid-cols-[28rem_minmax(0,1fr)]">
        <Stack gap="md">
          <Card>
            <CardTitle>About</CardTitle>
            <DescriptionList>
              <DescriptionItem label="Country">{creator.country}</DescriptionItem>
              <DescriptionItem label="Languages">{creator.languages.join(", ")}</DescriptionItem>
              <DescriptionItem label="Age">{creator.age} years old</DescriptionItem>
              <DescriptionItem label="Gender">{creator.genderIdentity}</DescriptionItem>
              <DescriptionItem label="Ethnicity">{creator.ethnicity.join(", ")}</DescriptionItem>
            </DescriptionList>
          </Card>
          <Card>
            <DescriptionList layout="stacked">
              {TAG_GROUPS.map(([label, field]) => (
                <DescriptionItem key={field} label={label} wide>
                  <TagList tags={creator[field]} />
                </DescriptionItem>
              ))}
            </DescriptionList>
          </Card>
          <CardGroup className="grid-cols-2">
            <Card>
              <Stat>
                <StatLabel>Rate</StatLabel>
                <StatValue size="sm">{formatRange(creator.rateRange)}</StatValue>
                <StatMeta>Per piece, asked by the creator</StatMeta>
              </Stat>
            </Card>
            <Card tone="brand">
              <Stat>
                <StatLabel>Internal</StatLabel>
                <StatValue size="sm">{formatRange(creator.internalRange)}</StatValue>
                <StatMeta>Per piece, from past collaborations</StatMeta>
              </Stat>
            </Card>
          </CardGroup>
        </Stack>
        <Stack gap="xl">
          <PageSection title="Portfolio" count={portfolio.length}>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
              {portfolio.map((video) => (
                <PortfolioVideo key={video.id} video={video} />
              ))}
            </div>
          </PageSection>
          <PageSection title="Collaborations" count={closedCollaborations.length}>
            <Stack gap="sm">
              {closedCollaborations.map((collaboration, index) => (
                <CollapsibleSection key={collaboration.id} variant="card" defaultOpen={index === 0}>
                  <CollapsibleHeader meta={formatShortDate(collaboration.closedAt)}>
                    {collaboration.projectName}
                  </CollapsibleHeader>
                  <CollapsibleBody>
                    <CollaborationTiles collaboration={collaboration} />
                  </CollapsibleBody>
                </CollapsibleSection>
              ))}
            </Stack>
          </PageSection>
        </Stack>
      </div>
    </Page>
  );
}
