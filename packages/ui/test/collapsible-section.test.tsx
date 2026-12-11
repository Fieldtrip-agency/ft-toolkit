import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  CollapsibleBody,
  CollapsibleContent,
  CollapsibleHeader,
  CollapsibleSection,
} from "../src/components/collapsible-section";

function classOf(markup: string, slot: string): string {
  const match = markup.match(
    new RegExp(`data-slot="${slot}"[^>]*class="([^"]*)"|class="([^"]*)"[^>]*data-slot="${slot}"`),
  );
  return match?.[1] ?? match?.[2] ?? "";
}

function section(props: Partial<React.ComponentProps<typeof CollapsibleSection>> = {}) {
  return renderToStaticMarkup(
    <CollapsibleSection defaultOpen {...props}>
      <CollapsibleHeader meta="Nov 18">Payment</CollapsibleHeader>
      <CollapsibleBody>Details</CollapsibleBody>
    </CollapsibleSection>,
  );
}

describe("CollapsibleSection", () => {
  it("separates header and body by spacing, never a line", () => {
    const markup = section();

    expect(classOf(markup, "collapsible-content").split(" ")).not.toContain("border-t");
    expect(classOf(markup, "collapsible-body").split(" ")).toContain("p-(--collapsible-body-pad)");
    expect(classOf(markup, "collapsible-body").split(" ")).toContain("pt-0");
  });

  it("fills the chevron disc with ink while the section is open", () => {
    expect(classOf(section({ defaultOpen: true }), "collapsible-chevron").split(" ")).toContain(
      "bg-primary",
    );
    expect(
      classOf(section({ defaultOpen: false }), "collapsible-chevron").split(" "),
    ).not.toContain("bg-primary");
  });

  it("puts the chevron after the title by default and before it with chevron start", () => {
    const end = section();
    const start = section({ chevron: "start" });

    expect(end.indexOf('data-slot="collapsible-chevron"')).toBeGreaterThan(end.indexOf("Payment"));
    expect(start.indexOf('data-slot="collapsible-chevron"')).toBeLessThan(start.indexOf("Payment"));
  });

  it("uses one padding for header and body, 20px by default and 14px when small", () => {
    const classes = classOf(section(), "collapsible-section");

    expect(classes).toContain("[--collapsible-pad:--spacing(5)]");
    expect(classes).toContain("[--collapsible-body-pad:var(--collapsible-pad)]");
    expect(classOf(section({ size: "sm" }), "collapsible-section")).toContain(
      "[--collapsible-pad:--spacing(3.5)]",
    );
    expect(section()).toMatch(
      /data-slot="collapsible-header"[^>]*><div class="[^"]*p-\(--collapsible-pad\)/,
    );
  });

  it("sets both variants on the grey surface, with no border", () => {
    for (const variant of ["default", "card"] as const) {
      const classes = classOf(section({ variant }), "collapsible-section").split(" ");

      expect(classes).toContain("surface-muted");
      expect(classes).not.toContain("border");
      expect(classes).not.toContain("border-border");
      expect(classes).not.toContain("bg-card");
    }
  });

  it("turns white inside a grey Card, CardGroup or section, where a grey one would vanish", () => {
    const classes = classOf(section(), "collapsible-section").split(" ");

    expect(classes).toEqual(
      expect.arrayContaining([
        "in-data-[slot=card]:surface-card",
        "in-data-[slot=card-group]:surface-card",
        "in-data-[slot=collapsible-section]:surface-card",
      ]),
    );
  });

  it("rounds the card variant like a Card and holds its tiles 8px in, so their corners stay concentric", () => {
    const classes = classOf(section({ variant: "card" }), "collapsible-section").split(" ");

    expect(classes).toEqual(
      expect.arrayContaining([
        "rounded-2xl",
        "[--collapsible-pad:var(--card-padding)]",
        "[--collapsible-body-pad:--spacing(2)]",
      ]),
    );
  });

  it("puts the media before the title and the description under it, outside the toggle", () => {
    const markup = renderToStaticMarkup(
      <CollapsibleSection>
        <CollapsibleHeader media={<img alt="" src="frame.jpg" />} description="English (US)">
          OURA_Holiday_UGC_v3.mp4
        </CollapsibleHeader>
      </CollapsibleSection>,
    );
    const button = markup.match(/<button[^>]*>(.*?)<\/button>/)?.[1] ?? "";

    expect(markup.indexOf('data-slot="collapsible-media"')).toBeLessThan(
      markup.indexOf("OURA_Holiday_UGC_v3.mp4"),
    );
    expect(markup.indexOf("English (US)")).toBeGreaterThan(
      markup.indexOf("OURA_Holiday_UGC_v3.mp4"),
    );
    expect(button).not.toContain("English (US)");
    expect(button).not.toContain("frame.jpg");
  });

  it("steps a small section's title down to wrapping body text; a card heading keeps one line", () => {
    const small = section({ size: "sm" }).match(
      /<button[^>]*class="([^"]*)"[^>]*><span class="([^"]*)"/,
    );
    const medium = section().match(/<button[^>]*class="([^"]*)"[^>]*><span class="([^"]*)"/);

    expect(small?.[1]).toContain("text-base font-medium");
    expect(small?.[2]).not.toContain("whitespace-nowrap");
    expect(medium?.[1]).toContain("text-heading");
    expect(medium?.[2]).toContain("whitespace-nowrap");
  });

  it("ends a wide header on the chevron, after the actions", () => {
    const markup = renderToStaticMarkup(
      <CollapsibleSection>
        <CollapsibleHeader actions={<button type="button">Download</button>}>
          Payment
        </CollapsibleHeader>
      </CollapsibleSection>,
    );

    expect(markup).toMatch(
      /class="flex @sm\/collapsible-header:order-3"><span data-slot="collapsible-chevron"/,
    );
    expect(markup).toMatch(/@sm\/collapsible-header:order-2"><button type="button">Download/);
  });

  it("names the toggle by its title alone and stretches it over the header", () => {
    const markup = section();
    const button = markup.match(/<button[^>]*>(.*?)<\/button>/);

    expect(button?.[0]).toContain("after:absolute");
    expect(button?.[1]).toContain("Payment");
    expect(button?.[1]).not.toContain("Nov 18");
  });

  it("raises the actions above the stretched toggle so they keep their own clicks", () => {
    const markup = renderToStaticMarkup(
      <CollapsibleSection>
        <CollapsibleHeader actions={<button type="button">Download</button>}>
          Payment
        </CollapsibleHeader>
      </CollapsibleSection>,
    );

    expect(markup).toMatch(/class="[^"]*relative z-10[^"]*"><button type="button">Download/);
  });

  it("links the header button to the content it toggles", () => {
    const markup = section();
    const controls = markup.match(/aria-controls="([^"]+)"/)?.[1];

    expect(markup).toContain('aria-expanded="true"');
    expect(controls).toBeTruthy();
    expect(markup).toContain(`id="${controls}"`);
  });

  it("follows the open prop when controlled", () => {
    const markup = renderToStaticMarkup(
      <CollapsibleSection open onOpenChange={() => {}}>
        <CollapsibleHeader>Payment</CollapsibleHeader>
        <CollapsibleBody>Details</CollapsibleBody>
      </CollapsibleSection>,
    );

    expect(markup).toContain("Details");
  });

  it("still lets an app remove the line with border-t-0, as apps do today", () => {
    const markup = renderToStaticMarkup(
      <CollapsibleSection defaultOpen>
        <CollapsibleHeader>Payment</CollapsibleHeader>
        <CollapsibleContent className="border-t-0">Details</CollapsibleContent>
      </CollapsibleSection>,
    );

    const classes = classOf(markup, "collapsible-content").split(" ");
    expect(classes).toContain("border-t-0");
    expect(classes).not.toContain("border-t");
  });
});
