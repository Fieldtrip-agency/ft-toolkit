import type { Meta, StoryObj } from "@storybook/react-vite";
import { MoreHorizontal } from "lucide-react";
import { Badge } from "../../src/components/badge";
import { Button } from "../../src/components/button";
import {
  Card,
  CardAction,
  CardArrow,
  CardDescription,
  CardFooter,
  CardGroup,
  CardHeader,
  CardLink,
  CardSection,
  CardTitle,
} from "../../src/components/card";
import { DescriptionItem, DescriptionList } from "../../src/components/description-list";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../src/components/dropdown-menu";
import { IconButton } from "../../src/components/icon-button";
import { LabeledField } from "../../src/components/labeled-field";
import { Grid } from "../../src/components/layout";
import { MemberAvatarStack } from "../../src/components/member-avatar-stack";
import { Stat, StatLabel, StatMeta, StatValue } from "../../src/components/stat";
import { StatusDot } from "../../src/components/status-dot";
import { FOCUS_RING_CLASS } from "../lib/control-states";
import { PEOPLE } from "../lib/fixtures";
import { DiscoveryStatusDot } from "../lib/pool-display";
import {
  CREATOR_PROFILE,
  DISCOVERY_REQUESTS,
  DISCOVERY_STATUS_LABELS,
  DISCOVERY_STATUSES,
  type DiscoveryStatus,
  formatMoney,
} from "../lib/pool-fixtures";
import { AnnotationCaption, getAnnotatedState, StateMarker } from "../lib/state-annotation";

const meta = {
  title: "Molecules/Card",
  component: Card,
  parameters: { layout: "padded" },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

const { rateRange, internalRange } = CREATOR_PROFILE;
const formatRange = ({ min, max }: { min: number; max: number }) =>
  `${formatMoney(min)}–${formatMoney(max)}`;

const CAMPAIGNS = [
  { name: "Spring UGC push", client: "Oatly", status: "Live", tone: "success", creators: 5 },
  { name: "Back to school", client: "Glossier", status: "In review", tone: "warning", creators: 3 },
  { name: "Holiday gifting", client: "Allbirds", status: "Draft", tone: "neutral", creators: 2 },
] as const;

const DISCOVERY_COUNT = Object.fromEntries(
  DISCOVERY_STATUSES.map((status) => [
    status,
    DISCOVERY_REQUESTS.filter((request) => request.status === status).length,
  ]),
) as Record<DiscoveryStatus, number>;

/** The cards of two real pages. Discovery's overview: the one emphasis card in ink that opens the list, two plain tiles and a tinted one, each with its label at the top and its figure at the bottom. Jade Rivera's profile: figures as white tiles in a CardGroup, then a titled card of facts. A card is a cream tile on the white panel; it has no border, rule or shadow. */
export const AllStates: Story = {
  render: () => (
    <div className="flex w-full max-w-4xl flex-col gap-10">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <Card solid asChild className="justify-between max-lg:col-span-2">
          <a href="#in-progress">
            <CardHeader>
              <StatLabel>{DISCOVERY_STATUS_LABELS.in_progress}</StatLabel>
              <CardAction>
                <CardArrow />
              </CardAction>
            </CardHeader>
            <StatValue size="lg">{DISCOVERY_COUNT.in_progress}</StatValue>
          </a>
        </Card>
        <Card className="justify-between">
          <DiscoveryStatusDot status="todo" />
          <StatValue>{DISCOVERY_COUNT.todo}</StatValue>
        </Card>
        <Card className="justify-between">
          <DiscoveryStatusDot status="backlog" />
          <StatValue>{DISCOVERY_COUNT.backlog}</StatValue>
        </Card>
        <Card color="green" className="justify-between">
          <StatLabel>{DISCOVERY_STATUS_LABELS.done}</StatLabel>
          <StatValue>{DISCOVERY_COUNT.done}</StatValue>
        </Card>
      </div>
      <div className="flex w-full max-w-md flex-col gap-4">
        <CardGroup className="grid-cols-2">
          <Card>
            <Stat>
              <StatLabel>Rate</StatLabel>
              <StatValue size="sm">{formatRange(rateRange)}</StatValue>
              <StatMeta>Per piece, asked by the creator</StatMeta>
            </Stat>
          </Card>
          <Card tone="brand">
            <Stat>
              <StatLabel>Internal</StatLabel>
              <StatValue size="sm">{formatRange(internalRange)}</StatValue>
              <StatMeta>Per piece, from past collaborations</StatMeta>
            </Stat>
          </Card>
        </CardGroup>
        <Card>
          <CardTitle>About</CardTitle>
          <DescriptionList>
            <DescriptionItem label="Country">{CREATOR_PROFILE.country}</DescriptionItem>
            <DescriptionItem label="Languages">
              {CREATOR_PROFILE.languages.join(", ")}
            </DescriptionItem>
            <DescriptionItem label="Age">{CREATOR_PROFILE.age} years old</DescriptionItem>
            <DescriptionItem label="Gender">{CREATOR_PROFILE.genderIdentity}</DescriptionItem>
            <DescriptionItem label="Ethnicity">
              {CREATOR_PROFILE.ethnicity.join(", ")}
            </DescriptionItem>
          </DescriptionList>
        </Card>
      </div>
    </div>
  ),
};

const CHECKS = [
  { label: "Time at company", tone: "success", detail: "4 yrs 1 mo" },
  { label: "Last raise", tone: "success", detail: "Jul 2025" },
  { label: "Rating", tone: "info", detail: "Needs verification" },
] as const;

/** One decision panel in sections separated by spacing: the note that changes what happens next, the checks, the budget, then the actions. A header first, then `CardSection`s. */
export const Sections: Story = {
  render: () => (
    <Card className="w-sm" aria-label="Decision" asChild>
      <aside>
        <CardHeader>
          <CardTitle>Priya Shah's note</CardTitle>
          <CardDescription>People review · Apr 12</CardDescription>
        </CardHeader>
        <p className="text-sm text-pretty">
          Above guidance, but the level change carries it. Approve as an exception.
        </p>
        <CardSection>
          <CardHeader>
            <CardTitle>Policy</CardTitle>
            <CardAction className="text-sm text-muted-foreground">2 of 3 met</CardAction>
          </CardHeader>
          {CHECKS.map((check) => (
            <div key={check.label} className="flex items-center justify-between gap-4">
              <StatusDot tone={check.tone} label={check.label} />
              <span className="text-sm text-muted-foreground tabular-nums">{check.detail}</span>
            </div>
          ))}
        </CardSection>
        <CardSection>
          <CardHeader>
            <CardTitle>Budget</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-2 gap-4">
            <LabeledField label="This request" value="+$7,700" />
            <LabeledField label="Left in Design" value="$41,300" />
          </div>
        </CardSection>
        <CardSection>
          <Button>Approve</Button>
          <Button variant="secondary">Request changes</Button>
        </CardSection>
      </aside>
    </Card>
  ),
};

export const WithHeaderAndFooter: Story = {
  render: () => (
    <Card className="w-md">
      <CardHeader>
        <CardTitle>Payout details</CardTitle>
        <CardDescription>Where we send creator payments each month.</CardDescription>
        <CardAction>
          <Badge variant="secondary">Verified</Badge>
        </CardAction>
      </CardHeader>
      <div className="grid grid-cols-2 gap-4">
        <LabeledField label="Bank" value="RBC Royal Bank" />
        <LabeledField label="Account" value="•••• 4821" />
      </div>
      <CardFooter>
        <Button variant="ghost" size="sm">
          Cancel
        </Button>
        <Button size="sm">Save changes</Button>
      </CardFooter>
    </Card>
  ),
};

const LINK_STATES = ["default", "hover", "focus-visible"] as const;

const SIMULATED_LINK_STATE: Record<(typeof LINK_STATES)[number], string | undefined> = {
  default: undefined,
  hover:
    "control-edge [&_[data-slot=card-arrow]]:bg-primary [&_[data-slot=card-arrow]]:text-primary-foreground",
  "focus-visible": FOCUS_RING_CLASS,
};

function CampaignMenu({ name }: { name: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton label={`Actions for ${name}`} variant="ghost" size="icon-sm">
          <MoreHorizontal />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>Rename</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function LinkStateCards() {
  return (
    <>
      {LINK_STATES.map((state) => (
        <StateMarker key={state} state={getAnnotatedState(state)} className="w-full">
          <Card asChild className={SIMULATED_LINK_STATE[state]}>
            <a href={`#${state}`}>
              <CardHeader>
                <CardTitle>Spring UGC push</CardTitle>
                <CardDescription>12 creators · ends Apr 30</CardDescription>
                <CardAction>
                  <CardArrow />
                </CardAction>
              </CardHeader>
              <StatusDot tone="success" label="Live" />
            </a>
          </Card>
        </StateMarker>
      ))}
    </>
  );
}

/** A linked card at rest, hovered (it draws an edge and its arrow fills with ink) and focused, on the panel and as white tiles in a CardGroup. */
export const LinkStates: Story = {
  render: () => (
    <div className="flex w-full max-w-4xl flex-col gap-4">
      <AnnotationCaption>on the panel: rest · hover · focus-visible</AnnotationCaption>
      <Grid cols={3}>
        <LinkStateCards />
      </Grid>
      <AnnotationCaption>in a CardGroup: rest · hover · focus-visible</AnnotationCaption>
      <CardGroup className="sm:grid-cols-3">
        <LinkStateCards />
      </CardGroup>
    </div>
  ),
};

/** `CardLink` makes the whole card open the record while the menu in CardAction stays its own target. */
export const LinkWithMenu: Story = {
  render: () => (
    <Grid min="md" className="w-full max-w-4xl">
      {CAMPAIGNS.map((campaign) => (
        <Card key={campaign.name}>
          <CardHeader>
            <CardTitle>
              <CardLink href={`#${campaign.name}`}>{campaign.name}</CardLink>
            </CardTitle>
            <CardDescription>{campaign.client}</CardDescription>
            <CardAction>
              <CampaignMenu name={campaign.name} />
            </CardAction>
          </CardHeader>
          <div className="flex items-center justify-between gap-3">
            <StatusDot tone={campaign.tone} label={campaign.status} />
            <MemberAvatarStack members={PEOPLE.slice(0, campaign.creators)} />
          </div>
        </Card>
      ))}
    </Grid>
  ),
};

/** `asChild` with a link: the whole card is the target; hover draws its edge and fills its `CardArrow` with ink, and focus shows the shared ring. */
export const LinkGrid: Story = {
  render: () => (
    <Grid min="md" className="w-full max-w-4xl">
      {CAMPAIGNS.map((campaign) => (
        <Card key={campaign.name} asChild>
          <a href={`#${campaign.name}`}>
            <CardHeader>
              <CardTitle>{campaign.name}</CardTitle>
              <CardDescription>{campaign.client}</CardDescription>
              <CardAction>
                <CardArrow />
              </CardAction>
            </CardHeader>
            <div className="flex items-center justify-between gap-3">
              <StatusDot tone={campaign.tone} label={campaign.status} />
              <MemberAvatarStack members={PEOPLE.slice(0, campaign.creators)} />
            </div>
          </a>
        </Card>
      ))}
    </Grid>
  ),
};

/** Related tiles sit in a `CardGroup`, where each Card turns white; `tone` tints the one figure that stands out. Jade Rivera's rate beside Pool's internal estimate, as on her profile. */
export const Group: Story = {
  render: () => (
    <CardGroup className="w-full max-w-md">
      <Card>
        <Stat>
          <StatLabel>Rate</StatLabel>
          <StatValue>{formatRange(rateRange)}</StatValue>
        </Stat>
      </Card>
      <Card tone="brand">
        <Stat>
          <StatLabel>Internal</StatLabel>
          <StatValue>{formatRange(internalRange)}</StatValue>
          <StatMeta>Estimated per piece from past collaborations</StatMeta>
        </Stat>
      </Card>
    </CardGroup>
  ),
};
