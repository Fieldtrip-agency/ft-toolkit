import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy } from "lucide-react";
import { Fragment } from "react";
import { Button } from "../../src/components/button";
import { Card } from "../../src/components/card";
import { DescriptionItem, DescriptionList } from "../../src/components/description-list";
import { MediaFrame, MediaFrameOverlay } from "../../src/components/media-frame";
import { MemberAvatarStack } from "../../src/components/member-avatar-stack";
import { Meter } from "../../src/components/meter";
import { PersonIdentity } from "../../src/components/person-identity";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../../src/components/sheet";
import { Stat, StatLabel, StatValue } from "../../src/components/stat";
import { TextLink } from "../../src/components/text-link";
import { CreatorAbout, CreatorRates, CreatorTags } from "../lib/patterns";
import { PriorityBadge, RatingBadge } from "../lib/pool-display";
import { CREATOR_PROFILE, DISCOVERY_REQUEST_DETAIL, photoUrl } from "../lib/pool-fixtures";

const meta = {
  title: "Blocks/Record sheet",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "One record opened beside its list, so the list keeps its place. The header names the record, the body opens with what identifies it best (a photo, a progress figure), then its facts as framed lists or the same cards its full page uses, and the footer holds what to do next. Built only from Sheet, DescriptionList, Card, MediaFrame and Stat: the record is the app's, the shape is the kit's.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const creator = CREATOR_PROFILE;
const request = DISCOVERY_REQUEST_DETAIL;

/** Pool, creator-preview-sheet.tsx: a creator opened from a collaboration, as creator-profile-info.tsx lays it out. */
function CreatorSheet() {
  return (
    <Sheet defaultOpen>
      <SheetTrigger asChild>
        <Button variant="outline">{creator.fullName}</Button>
      </SheetTrigger>
      <SheetContent side="right" size="lg" showCloseButton>
        <SheetHeader>
          <SheetTitle>{creator.fullName}</SheetTitle>
          <SheetDescription>{creator.email}</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <MediaFrame
            aspect="4/5"
            radius="xl"
            priority
            scrim="bottom"
            src={photoUrl(creator.photoSeed, 960)}
            alt={creator.fullName}
          >
            <MediaFrameOverlay>
              <RatingBadge rating={creator.overallRating} />
            </MediaFrameOverlay>
          </MediaFrame>
          <CreatorAbout creator={creator} />
          <CreatorTags creator={creator} />
          <CreatorRates creator={creator} />
        </SheetBody>
        <SheetFooter>
          <Button variant="secondary" className="sm:flex-1">
            <Copy />
            Copy email
          </Button>
          <Button className="sm:flex-1">View full profile</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

/** Pool, discovery-request-summary.tsx: a discovery request's details, beside the profiles sourced for it. */
function RequestSheet() {
  const sourcedPercent = (request.profilesFound / request.profilesToSource) * 100;
  return (
    <Sheet defaultOpen>
      <SheetTrigger asChild>
        <Button variant="outline">Request details</Button>
      </SheetTrigger>
      <SheetContent side="right" size="md" showCloseButton>
        <SheetHeader>
          <SheetTitle>{request.clientName}</SheetTitle>
          <SheetDescription className="sr-only">Request details</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <Card>
            <Stat>
              <StatLabel>Profiles sourced</StatLabel>
              <StatValue size="sm">
                {request.profilesFound} of {request.profilesToSource}
              </StatValue>
            </Stat>
            <Meter value={sourcedPercent} fill aria-label="Profiles sourced" />
          </Card>
          <DescriptionList frame divided>
            <DescriptionItem label="Priority">
              {request.priority ? <PriorityBadge priority={request.priority} /> : null}
            </DescriptionItem>
            <DescriptionItem label="Assignees">
              <MemberAvatarStack members={request.assignees} showNames />
            </DescriptionItem>
            <DescriptionItem label="Request date">{request.createdAt}</DescriptionItem>
            <DescriptionItem label="Deadline">{request.deadline}</DescriptionItem>
          </DescriptionList>
          <DescriptionList frame divided>
            <DescriptionItem label="Platforms">{request.platforms.join(", ")}</DescriptionItem>
            <DescriptionItem label="Tier">
              {request.tiers.map((tier, index) => (
                <Fragment key={tier}>
                  {index > 0 ? <br /> : null}
                  {tier}
                </Fragment>
              ))}
            </DescriptionItem>
            <DescriptionItem label="Contact details">
              {request.contactDetails.join(", ")}
            </DescriptionItem>
            <DescriptionItem label="Personas / Topics">{request.personasTopics}</DescriptionItem>
            <DescriptionItem label="Deliverables">{request.deliverables}</DescriptionItem>
          </DescriptionList>
          <DescriptionList frame divided>
            <DescriptionItem label="Discovery brief">
              <TextLink tone="default" href={request.briefUrl}>
                docs.google.com/document
              </TextLink>
            </DescriptionItem>
            <DescriptionItem label="Notes / Context" layout="stacked">
              {request.notes}
            </DescriptionItem>
            <DescriptionItem label="Blacklist / No-go content" layout="stacked">
              {request.blacklist}
            </DescriptionItem>
            <DescriptionItem label="References" layout="stacked">
              {request.references}
            </DescriptionItem>
          </DescriptionList>
          <DescriptionList className="px-5 pt-2">
            <DescriptionItem label="Requested by">
              <PersonIdentity name={request.author.name} imageUrl={request.author.imageUrl} />
            </DescriptionItem>
            <DescriptionItem label="Completed">{request.completedAt}</DescriptionItem>
          </DescriptionList>
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}

/** A person: the photo leads, then the same About, tags and rate cards as their full profile page, so the sheet previews the page instead of summarising it differently. Two actions share the footer. */
export const WithPhoto: Story = { render: () => <CreatorSheet /> };

/** A request: a progress figure leads, then its facts in framed lists grouped as the app groups them (who and when, scope, context), and who asked for it last and quiet. Nothing to do from here, so no footer. */
export const WithoutPhoto: Story = { render: () => <RequestSheet /> };
