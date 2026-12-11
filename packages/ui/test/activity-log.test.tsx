import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ActivityLog } from "../src/components/activity-log";
import { Progress } from "../src/components/progress";
import { StatusMark } from "../src/components/status-mark";

const LINES = [
  "Looking for the disclaimer “Oura Ring is not a medical device.”",
  "Checking the rule “Wordmark on the end card”",
  "Listening for silence, clipping and loudness problems",
  "Checking the rules in “Oura brand voice guidelines 2026”",
];

const rowsOf = (markup: string) =>
  [...markup.matchAll(/<p class="([^"]*)"[^>]*><span[^>]*>([^<]*)<\/span><\/p>/g)].map(
    ([, className, text]) => ({ className, text }),
  );

describe("ActivityLog", () => {
  it("hides its changing lines from screen readers", () => {
    expect(renderToStaticMarkup(<ActivityLog lines={LINES} />)).toContain('aria-hidden="true"');
  });

  it("from three lines on, puts the one at work in ink between the one done and the next", () => {
    const rows = rowsOf(renderToStaticMarkup(<ActivityLog lines={LINES} />));
    const inInk = rows.filter((row) => row.className.split(" ").includes("text-foreground"));

    expect(inInk.map((row) => row.text)).toEqual([LINES[0]]);
    expect(rows.map((row) => row.text)).toContain(LINES[LINES.length - 1]);
    expect(rows.map((row) => row.text)).toContain(LINES[1]);
  });

  it("holds fewer than three lines still, all in ink", () => {
    const markup = renderToStaticMarkup(<ActivityLog lines={LINES.slice(0, 2)} />);

    expect(markup).not.toContain("translateY");
    expect(rowsOf(markup).map((row) => row.text)).toEqual(LINES.slice(0, 2));
    expect(markup).toMatch(/class="[^"]*text-foreground[^"]*"><p/);
  });
});

describe("Progress", () => {
  it("sweeps a light along the bar only while the job is working", () => {
    expect(renderToStaticMarkup(<Progress value={64} working />)).toContain(
      "animate-progress-sweep",
    );
    expect(renderToStaticMarkup(<Progress value={64} />)).not.toContain("animate-progress-sweep");
  });
});

describe("StatusMark", () => {
  it("is read out by its label, and hidden when words beside it say the same", () => {
    const labelled = renderToStaticMarkup(
      <StatusMark tone="destructive" label="Flagged">
        !
      </StatusMark>,
    );
    const decorative = renderToStaticMarkup(<StatusMark tone="success">✓</StatusMark>);

    expect(labelled).toContain('role="img"');
    expect(labelled).toContain('aria-label="Flagged"');
    expect(decorative).toContain('aria-hidden="true"');
    expect(decorative).not.toContain("role=");
  });

  it("fills with the tone's base when solid and its tint otherwise", () => {
    const solid = renderToStaticMarkup(
      <StatusMark tone="destructive" solid>
        !
      </StatusMark>,
    );
    const tinted = renderToStaticMarkup(<StatusMark tone="destructive">!</StatusMark>);

    expect(solid).toContain("bg-tone text-tone-on");
    expect(solid).not.toContain("bg-tone-pill");
    expect(tinted).toContain("bg-tone-pill");
  });
});
