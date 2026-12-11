import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileVideo, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Badge } from "../../src/components/badge";
import { Button } from "../../src/components/button";
import {
  CheckResultActivity,
  CheckResultGroup,
  CheckResultInspectSurface,
  CheckResultRow,
} from "../../src/components/check-result";
import { FileName } from "../../src/components/file-name";
import { FindingCard, FindingDiff, FindingFilterBar } from "../../src/components/finding";
import { MediaFrame } from "../../src/components/media-frame";
import { StatusDot } from "../../src/components/status-dot";
import { MediaTimelinePlayer } from "../../src/components/timeline-markers";
import { photoUrl } from "../lib/pool-fixtures";

const meta = {
  title: "Organisms/Check result",
  component: CheckResultGroup,
  parameters: { layout: "padded" },
} satisfies Meta<typeof CheckResultGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const GroupedBuildList: Story = {
  args: { title: "Needs revision" },
  render: () => (
    <div className="flex max-w-4xl flex-col gap-5">
      <CheckResultGroup title="Analysing" count={1}>
        <CheckResultRow
          media={
            <MediaFrame
              src={photoUrl(9, 160)}
              alt=""
              aspect="square"
              radius="md"
              icon={FileVideo}
              className="size-12"
            />
          }
          title={<FileName name="Campaign_Cut_v4.mp4" />}
          description="English (US)"
          badge={<StatusDot tone="info" pulse label="0:48" />}
        >
          <CheckResultActivity
            variant="inline"
            percent={64}
            progressLabel="3 of 6 checks done"
            lines={[
              "Looking for the required product disclaimer",
              "Checking on-screen captions for spelling",
              "Reviewing brand voice guidelines",
            ]}
          />
        </CheckResultRow>
      </CheckResultGroup>

      <CheckResultGroup title="Needs revision" count={2}>
        <CheckResultRow
          media={
            <MediaFrame
              src={photoUrl(16, 160)}
              alt=""
              aspect="square"
              radius="md"
              icon={FileVideo}
              className="size-12"
            />
          }
          title={<FileName name="Holiday_UGC_v3.mp4" />}
          description="English (US) · 4 min ago"
          badge={
            <Badge variant="destructive" size="md">
              4 issues
            </Badge>
          }
          onOpen={() => {}}
        />
        <CheckResultRow
          media={
            <MediaFrame
              src={photoUrl(34, 160)}
              alt=""
              aspect="square"
              radius="md"
              icon={FileVideo}
              className="size-12"
            />
          }
          title={<FileName name="Meta_Static_v2.png" />}
          description="English (US) · 18 min ago"
          badge={
            <Badge variant="warning" size="md">
              2 unsure
            </Badge>
          }
          onOpen={() => {}}
        />
      </CheckResultGroup>

      <CheckResultGroup title="Error" count={1}>
        <CheckResultRow
          media={
            <MediaFrame alt="" aspect="square" radius="md" icon={FileVideo} className="size-12" />
          }
          title={<FileName name="Founders_cut_v2.mov" />}
          description="This file couldn't be read. Try again."
          badge={
            <Badge variant="destructive" size="md">
              Error
            </Badge>
          }
          action={
            <Button variant="secondary" size="sm">
              <RotateCcw />
              Retry
            </Button>
          }
        />
      </CheckResultGroup>
    </div>
  ),
};

export const FullScreenInspectSurface: Story = {
  args: { title: "Inspect surface" },
  render: () => {
    const [filter, setFilter] = useState("all");
    const [selectedId, setSelectedId] = useState("f1");
    const [time, setTime] = useState(4);

    return (
      <div className="h-[82vh] max-w-7xl">
        <CheckResultInspectSurface
          title={<FileName name="Holiday_UGC_v3.mp4" />}
          description="English (US) · 4 min ago"
          badge={
            <Badge variant="destructive" size="md">
              Needs revision
            </Badge>
          }
          position="1 of 12"
          onPrevious={() => {}}
          onNext={() => {}}
          onClose={() => {}}
          media={
            <MediaTimelinePlayer
              poster={photoUrl(16, 720)}
              aspect="9/16"
              duration={32}
              currentTime={time}
              activeLabel="0:04 · Typo in on-screen caption"
              onSeek={setTime}
              markers={[
                { id: "f1", at: 4, label: "Typo in caption", tone: "destructive" },
                { id: "f2", at: 17, label: "Banned claim", tone: "destructive" },
              ]}
              activeMarkerId={selectedId}
              onSelectMarker={(id) => {
                setSelectedId(id);
                setTime(id === "f1" ? 4 : 17);
              }}
            />
          }
        >
          <FindingFilterBar
            items={[
              { id: "all", label: "All", count: 2 },
              { id: "typos", label: "Typos", count: 1 },
              { id: "neverSay", label: "Never say", count: 1 },
            ]}
            value={filter}
            onValueChange={setFilter}
          />
          <FindingCard
            tone="destructive"
            title="Typo in on-screen caption"
            preview="“you’re” → “your”"
            selected={selectedId === "f1"}
            onSelect={() => {
              setSelectedId("f1");
              setTime(4);
            }}
          >
            <FindingDiff before="Track you’re sleep" after="Track your sleep" />
          </FindingCard>
        </CheckResultInspectSurface>
      </div>
    );
  },
};
