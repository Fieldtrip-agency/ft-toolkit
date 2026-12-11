import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { MediaTimelinePlayer, TimelineMarkers } from "../../src/components/timeline-markers";
import { photoUrl } from "../lib/pool-fixtures";

const SAMPLE_MARKERS = [
  { id: "m1", at: 4, label: "Caption typo in opening hook", tone: "destructive" },
  { id: "m2", at: 17, label: "Unsupported claim in voice-over", tone: "destructive" },
  { id: "m3", at: 28, label: "End-card wordmark duration unsure", tone: "warning" },
] as const;

const meta = {
  title: "Molecules/Timeline markers",
  component: TimelineMarkers,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TimelineMarkers>;

export default meta;
type Story = StoryObj<typeof meta>;

export const VerticalPhonePlayer: Story = {
  args: { duration: 32, markers: SAMPLE_MARKERS },
  render: () => {
    const [time, setTime] = useState(17);
    const [activeId, setActiveId] = useState("m2");
    const active = SAMPLE_MARKERS.find((item) => item.id === activeId);
    return (
      <div className="surface-muted max-w-lg rounded-3xl p-8">
        <MediaTimelinePlayer
          poster={photoUrl(16, 720)}
          alt="Vertical UGC frame preview"
          aspect="9/16"
          duration={32}
          currentTime={time}
          activeLabel={
            active ? `0:${String(active.at).padStart(2, "0")} · ${active.label}` : undefined
          }
          onSeek={setTime}
          markers={SAMPLE_MARKERS}
          activeMarkerId={activeId}
          onSelectMarker={(id) => {
            setActiveId(id);
            const hit = SAMPLE_MARKERS.find((item) => item.id === id);
            if (hit) setTime(hit.at);
          }}
        />
      </div>
    );
  },
};

export const StandaloneScrubber: Story = {
  args: { duration: 90, markers: SAMPLE_MARKERS },
  render: () => {
    const [time, setTime] = useState(24);
    return (
      <div className="surface-muted max-w-2xl rounded-2xl p-4">
        <div className="surface-card flex items-center gap-3 rounded-xl px-4 py-3">
          <TimelineMarkers
            duration={90}
            currentTime={time}
            onSeek={setTime}
            markers={[
              { id: "d1", at: 3, label: "Opening caption spelling", tone: "destructive" },
              { id: "d2", at: 12, label: "Missing product disclaimer", tone: "destructive" },
              { id: "d3", at: 24, label: "Price mention needs footnote", tone: "warning" },
              { id: "d4", at: 41, label: "Prohibited comparison term", tone: "destructive" },
              { id: "d5", at: 76, label: "Logo clearance on split screen", tone: "warning" },
            ]}
          />
        </div>
      </div>
    );
  },
};
