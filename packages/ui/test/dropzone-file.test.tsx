import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DropzoneFile } from "../src/components/dropzone";
import { TooltipProvider } from "../src/components/tooltip";

const render = (node: ReactNode) => renderToStaticMarkup(<TooltipProvider>{node}</TooltipProvider>);

describe("DropzoneFile", () => {
  it("reports only the size of a file that is picked but not uploading", () => {
    const markup = render(
      <DropzoneFile name="Glossier brand guidelines.pdf" size={3_200_000} onRemove={() => {}} />,
    );

    expect(markup).toContain("3.1 MB");
    expect(markup).not.toContain("Uploaded");
    expect(markup).not.toContain('role="progressbar"');
    expect(markup).toContain('aria-label="Remove file"');
  });

  it("shows its progress and offers to cancel while uploading", () => {
    const markup = render(
      <DropzoneFile
        name="hook-v2.mp4"
        size={8_400_000}
        status="uploading"
        progress={64.4}
        onRemove={() => {}}
      />,
    );

    expect(markup).toContain("Uploading 64%");
    expect(markup).toContain('role="progressbar"');
    expect(markup).toContain('aria-label="Cancel upload"');
  });

  it("says why it failed and offers a retry only then", () => {
    const failed = render(
      <DropzoneFile
        name="demo-cut.mov"
        size={6_100_000}
        status="failed"
        error="Connection lost"
        onRetry={() => {}}
      />,
    );
    const uploaded = render(
      <DropzoneFile name="demo-cut.mov" size={6_100_000} status="uploaded" onRetry={() => {}} />,
    );

    expect(failed).toContain("Connection lost");
    expect(failed).toContain('aria-label="Retry upload"');
    expect(uploaded).toContain("Uploaded");
    expect(uploaded).not.toContain("Retry upload");
  });
});
