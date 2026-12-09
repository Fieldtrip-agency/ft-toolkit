import { BellIcon } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button } from "../src/components/button";

describe("Button loading", () => {
  const spinnerCount = (markup: string) => markup.match(/data-slot="button-spinner"/g)?.length ?? 0;

  it("swaps the leading icon for the spinner and keeps the label", () => {
    const markup = renderToStaticMarkup(
      <Button loading>
        <BellIcon />
        Send invite
      </Button>,
    );

    expect(spinnerCount(markup)).toBe(1);
    expect(markup).not.toContain("lucide-bell");
    expect(markup).toContain("Send invite");
  });

  it("swaps a trailing icon at the end", () => {
    const markup = renderToStaticMarkup(
      <Button loading>
        Continue
        <BellIcon data-icon="inline-end" />
      </Button>,
    );

    expect(markup).toMatch(
      /Continue<svg[^>]*data-slot="button-spinner"[^>]*data-icon="inline-end"/,
    );
  });

  it("lays the spinner over a text-only label, which stays in the accessible name", () => {
    const markup = renderToStaticMarkup(<Button loading>Save changes</Button>);

    expect(spinnerCount(markup)).toBe(1);
    expect(markup).toContain('<span class="opacity-0">Save changes</span>');
    expect(markup).toContain('aria-busy="true"');
  });
});

describe("Button geometry", () => {
  const classesOf = (markup: string) => (markup.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

  it("sizes icon-md at the 40px control height, for an arrow or disc in a card footer", () => {
    const markup = renderToStaticMarkup(
      <Button size="icon-md" aria-label="Open">
        <BellIcon />
      </Button>,
    );

    expect(classesOf(markup)).toContain("size-control-md");
  });

  it("pads a default button 20px and presses it to 95%", () => {
    const classes = classesOf(renderToStaticMarkup(<Button>Save changes</Button>));

    expect(classes).toContain("px-5");
    expect(classes).toContain("active:not-aria-[haspopup]:scale-95");
  });
});

describe("Button hover", () => {
  const classesOf = (markup: string) => (markup.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

  it("draws an edge on a hovered or open secondary button and never darkens its fill", () => {
    const classes = classesOf(renderToStaticMarkup(<Button variant="secondary">Filters</Button>));

    expect(classes).toEqual(
      expect.arrayContaining([
        "bg-control",
        "hover:control-edge",
        "data-popup-open:control-edge",
        "data-[state=open]:control-edge",
      ]),
    );
    expect(classes.filter((name) => /^(hover|data-.*):bg-/.test(name))).toEqual([]);
  });
});
