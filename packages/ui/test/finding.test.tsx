import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  AnnotatedText,
  CheckStatusList,
  CheckStatusRow,
  FindingCard,
  FindingDiff,
  FindingFacts,
  FindingFilterBar,
  FindingNote,
  FindingRuleText,
} from "../src/components/finding";

describe("Finding components", () => {
  it("renders ink-active FindingFilterBar pills", () => {
    const markup = renderToStaticMarkup(
      <FindingFilterBar
        items={[
          { id: "all", label: "All", count: 4 },
          { id: "typos", label: "Typos", count: 2 },
        ]}
        value="typos"
        onValueChange={() => {}}
      />,
    );

    expect(markup).toContain('data-slot="finding-filter-bar"');
    expect(markup).toContain('aria-pressed="true"');
    expect(markup).toContain("bg-primary text-primary-foreground");
  });

  it("renders breathable FindingCard showing preview when closed and details when selected", () => {
    const closed = renderToStaticMarkup(
      <FindingCard
        tone="destructive"
        title="Typo in on-screen caption"
        preview="you're → your"
        location={<span>0:04</span>}
      >
        <FindingDiff before="Track you're sleep" after="Track your sleep" />
      </FindingCard>,
    );

    const open = renderToStaticMarkup(
      <FindingCard tone="warning" title="Wordmark duration short" preview="1.5 seconds" selected>
        <FindingNote>A second look did not confirm it.</FindingNote>
        <FindingFacts
          items={[
            {
              label: "Custom rule",
              value: (
                <FindingRuleText text="The brand wordmark must stay on screen for at least two full seconds in the final frame, centred on a plain uncluttered background with clear contrast." />
              ),
            },
          ]}
        />
      </FindingCard>,
    );

    expect(closed).toContain('data-slot="finding-card"');
    expect(closed).toContain("you&#x27;re → your");
    expect(open).toContain('data-selected="true"');
    expect(open).not.toContain("1.5 seconds");
    expect(open).toContain('data-slot="finding-note"');
    expect(open).toContain("Show more");
  });

  it("highlights matching spans in AnnotatedText and marks active selection", () => {
    const markup = renderToStaticMarkup(
      <AnnotatedText
        text="0ura Membership unlocks daily readiness and my favourite sleep and recovery tool."
        annotations={[
          { id: "a1", quote: "0ura Membership", tone: "warning" },
          { id: "a2", quote: "recovery tool", tone: "destructive" },
        ]}
        activeId="a1"
        onSelect={() => {}}
      />,
    );

    expect(markup).toContain('data-slot="annotated-text"');
    expect(markup).toContain('aria-pressed="true"');
    expect(markup).toContain("0ura Membership");
    expect(markup).toContain("recovery tool");
  });

  it("renders CheckStatusList cleanly for passing checks", () => {
    const markup = renderToStaticMarkup(
      <CheckStatusList>
        <CheckStatusRow title="Video quality" description="1080x1920, steady exposure." />
        <CheckStatusRow title="Audio quality" verdict="unsure" description="Music loud." />
      </CheckStatusList>,
    );

    expect(markup).toContain('data-slot="check-status-list"');
    expect(markup).toContain('data-verdict="pass"');
    expect(markup).toContain('data-verdict="unsure"');
  });
});
