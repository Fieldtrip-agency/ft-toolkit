import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  formatTimelineSeconds,
  MediaTimelinePlayer,
  TimelineMarkers,
} from "../src/components/timeline-markers";
import { TooltipProvider } from "../src/components/tooltip";

describe("TimelineMarkers & MediaTimelinePlayer", () => {
  it("formats seconds cleanly as m:ss and h:mm:ss", () => {
    expect(formatTimelineSeconds(4)).toBe("0:04");
    expect(formatTimelineSeconds(75)).toBe("1:15");
    expect(formatTimelineSeconds(3665)).toBe("1:01:05");
  });

  it("renders embedded scrubber notches with accessible names", () => {
    const markup = renderToStaticMarkup(
      <TooltipProvider>
        <TimelineMarkers
          duration={30}
          currentTime={4}
          activeId="f1"
          markers={[
            { id: "f1", at: 4, label: "Typo in caption", tone: "destructive" },
            { id: "f2", at: 17, label: "Banned claim", tone: "destructive" },
            { id: "f3", at: 28, label: "Wordmark duration", tone: "warning" },
          ]}
        />
      </TooltipProvider>,
    );

    expect(markup).toContain('data-slot="timeline-markers"');
    expect(markup).toContain('aria-label="0:04 · Typo in caption"');
    expect(markup).toContain('aria-pressed="true"');
  });

  it("renders vertical 9:16 MediaTimelinePlayer by default with active label and synced notches", () => {
    const markup = renderToStaticMarkup(
      <TooltipProvider>
        <MediaTimelinePlayer
          poster="https://example.com/poster.jpg"
          duration={45}
          currentTime={17}
          activeLabel="0:17 · Banned claim"
          onSeek={() => {}}
          markers={[{ id: "m1", at: 17, label: "Banned claim", tone: "destructive" }]}
          activeMarkerId="m1"
        />
      </TooltipProvider>,
    );

    expect(markup).toContain('data-slot="media-timeline-player"');
    expect(markup).toContain("aspect-9/16");
    expect(markup).toContain("0:17 · Banned claim");
    expect(markup).toContain("0:45");
  });

  it("renders nothing when duration is zero", () => {
    expect(renderToStaticMarkup(<TimelineMarkers duration={0} markers={[]} />)).toBe("");
  });
});
