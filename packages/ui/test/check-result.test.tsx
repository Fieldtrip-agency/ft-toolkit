import { AlertTriangle } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Alert, AlertTitle } from "../src/components/alert";
import {
  CheckResultActivity,
  CheckResultGroup,
  CheckResultInspectSurface,
  CheckResultRow,
} from "../src/components/check-result";
import { TooltipProvider } from "../src/components/tooltip";

describe("CheckResult", () => {
  it("renders a cream group holding breathable white asset rows", () => {
    const markup = renderToStaticMarkup(
      <CheckResultGroup title="Needs revision" count={4}>
        <CheckResultRow
          title="OURA_Holiday_UGC_v3.mp4"
          description="English (US) · 4 min ago"
          badge={<span>4 issues</span>}
          onOpen={() => {}}
        />
      </CheckResultGroup>,
    );

    expect(markup).toContain('data-slot="check-result-group"');
    expect(markup).toContain("surface-muted");
    expect(markup).toContain('data-slot="check-result-row"');
    expect(markup).toContain("surface-card");
    expect(markup).toContain("OURA_Holiday_UGC_v3.mp4");
    expect(markup).toContain('data-slot="result-row-arrow"');
  });

  it("supports collapsible groups for large Passed lists", () => {
    const markup = renderToStaticMarkup(
      <CheckResultGroup title="Passed" count={12} collapsible defaultOpen={false}>
        <CheckResultRow title="Passed_cut.mov" />
      </CheckResultGroup>,
    );

    expect(markup).toContain('data-state="closed"');
    expect(markup).toContain('aria-expanded="false"');
  });

  it("renders inline running activity with no percentage clutter", () => {
    const markup = renderToStaticMarkup(
      <CheckResultRow title="OURA_Holiday_UGC_v4.mp4" badge={<span>0:48</span>}>
        <CheckResultActivity
          variant="inline"
          percent={64}
          progressLabel="3 of 6 checks done"
          lines={["Checking typos", "Looking for disclaimer", "Reviewing brand voice"]}
          notice="The model is busy, trying again (attempt 2)"
        />
      </CheckResultRow>,
    );

    expect(markup).toContain('data-slot="check-result-activity"');
    expect(markup).toContain('data-variant="inline"');
    expect(markup).toContain('data-working="true"');
    expect(markup).not.toContain("64%");
    expect(markup).toContain("The model is busy, trying again (attempt 2)");
  });

  it("renders the two-half full-screen inspection surface with navigation and notice", () => {
    const markup = renderToStaticMarkup(
      <TooltipProvider>
        <CheckResultInspectSurface
          title="OURA_Holiday_UGC_v3.mp4"
          description="English (US) · 4 min ago"
          badge={<span>Needs revision</span>}
          position="1 of 14"
          onPrevious={() => {}}
          onNext={() => {}}
          onClose={() => {}}
          notice={
            <Alert variant="warning">
              <AlertTriangle />
              <AlertTitle>Client rules changed after this run.</AlertTitle>
            </Alert>
          }
          media={<div>Vertical video stage</div>}
        >
          <div>Breathable review pane</div>
        </CheckResultInspectSurface>
      </TooltipProvider>,
    );

    expect(markup).toContain('data-slot="check-result-inspect"');
    expect(markup).toContain('data-slot="check-result-media-stage"');
    expect(markup).toContain('data-slot="check-result-review-pane"');
    expect(markup).toContain("1 of 14");
    expect(markup).toContain("Vertical video stage");
    expect(markup).toContain("Breathable review pane");
  });
});
