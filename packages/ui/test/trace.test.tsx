import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { IconButton } from "../src/components/icon-button";
import { Reasoning } from "../src/components/reasoning";
import { TooltipProvider } from "../src/components/tooltip";
import { Trace, TraceStep } from "../src/components/trace";

const render = (node: ReactNode) => renderToStaticMarkup(<TooltipProvider>{node}</TooltipProvider>);

describe("Trace", () => {
  it("toggles only a step that has details", () => {
    const plain = render(
      <Trace>
        <TraceStep title="Preparing the video" />
      </Trace>,
    );
    const opening = render(
      <Trace>
        <TraceStep title="Read on-screen text" defaultOpen>
          3 lines
        </TraceStep>
      </Trace>,
    );

    expect(plain).not.toContain("<button");
    expect(opening).toContain('aria-expanded="true"');
    expect(opening).toContain('data-slot="trace-details"');
  });

  it("renders closed details not at all", () => {
    const markup = render(
      <Trace>
        <TraceStep title="Read on-screen text">3 lines</TraceStep>
      </Trace>,
    );

    expect(markup).toContain('aria-expanded="false"');
    expect(markup).not.toContain("3 lines");
  });

  it("names each status for a screen reader and sweeps only a running title", () => {
    const markup = render(
      <Trace>
        <TraceStep status="done" title="Preparing the video" />
        <TraceStep status="running" title="Reviewing the video" />
        <TraceStep status="pending" title="Writing up results" />
        <TraceStep status="error" title="Matching the logo" />
      </Trace>,
    );

    for (const label of ["Done: ", "In progress: ", "Not started: ", "Failed: "]) {
      expect(markup).toContain(label);
    }
    expect(markup.match(/text-shimmer/g)).toHaveLength(1);
    expect(markup).toMatch(/data-status="error"[\s\S]*text-destructive/);
  });

  it("keeps a finished step's own mark", () => {
    const markup = render(
      <Trace>
        <TraceStep icon={<Search data-testid="mark" />} title="Searched the brief" />
      </Trace>,
    );

    expect(markup).toContain('data-testid="mark"');
    expect(markup).not.toContain("lucide-check");
  });

  it("puts actions outside the toggle, so they keep their own click", () => {
    const markup = render(
      <Trace>
        <TraceStep
          title="Never say"
          actions={
            <IconButton label="Report a problem" variant="ghost" size="icon-xs">
              <Search />
            </IconButton>
          }
        >
          details
        </TraceStep>
      </Trace>,
    );
    const toggle = markup.slice(markup.indexOf('data-slot="trace-trigger"'));

    expect(toggle.slice(0, toggle.indexOf("</button>"))).not.toContain("Report a problem");
    expect(markup).toContain('aria-label="Report a problem"');
  });
});

describe("Reasoning", () => {
  it("shows the thinking while the model thinks", () => {
    const markup = render(<Reasoning status="running">Checking the captions</Reasoning>);

    expect(markup).toContain("Thinking…");
    expect(markup).toContain("Checking the captions");
  });

  it("folds away once done and says how long it took", () => {
    const markup = render(
      <Reasoning status="done" duration={75}>
        Checking the captions
      </Reasoning>,
    );

    expect(markup).toContain("Thought for 1m 15s");
    expect(markup).not.toContain("Checking the captions");
  });
});
