import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "../src/components/prompt-input";
import { TooltipProvider } from "../src/components/tooltip";

const render = (node: ReactNode) => renderToStaticMarkup(<TooltipProvider>{node}</TooltipProvider>);

describe("PromptInput", () => {
  it("sends with a round arrow when the send has no label", () => {
    const markup = render(<PromptInputSubmit />);

    expect(markup).toContain('aria-label="Send"');
    expect(markup).toContain('type="submit"');
  });

  it("names a send that does a job", () => {
    const markup = render(<PromptInputSubmit>Analyse</PromptInputSubmit>);

    expect(markup).toContain('type="submit"');
    expect(markup).toContain("Analyse");
  });

  it("turns the send into Stop while running, which never submits the form", () => {
    const markup = render(<PromptInputSubmit status="running" />);

    expect(markup).toContain('aria-label="Stop"');
    expect(markup).toContain('type="button"');
    expect(markup).not.toContain('type="submit"');
  });

  it("starts the textarea one line tall and lets it grow with its text", () => {
    const markup = render(
      <PromptInput>
        <PromptInputTextarea aria-label="Ask" />
        <PromptInputFooter>
          <PromptInputSubmit />
        </PromptInputFooter>
      </PromptInput>,
    );

    expect(markup).toContain('rows="1"');
    expect(markup).toContain("field-sizing-content");
  });
});
