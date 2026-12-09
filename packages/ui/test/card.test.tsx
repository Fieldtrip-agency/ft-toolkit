import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Card, CardArrow, CardGroup, CardLink, CardTitle } from "../src/components/card";
import { RecordCardHeader, RecordCardMark } from "../src/components/record-card";

function classesOf(markup: string, slot: string): string[] {
  const match = markup.match(
    new RegExp(`data-slot="${slot}"[^>]*class="([^"]*)"|class="([^"]*)"[^>]*data-slot="${slot}"`),
  );
  return (match?.[1] ?? match?.[2] ?? "").replaceAll("&amp;", "&").split(" ");
}

describe("CardTitle", () => {
  it("is a heading, so screen readers can jump between cards", () => {
    expect(renderToStaticMarkup(<CardTitle>Proposal</CardTitle>)).toMatch(
      /^<h2 [^>]*>Proposal<\/h2>$/,
    );
  });

  it("takes the level of its place in the outline", () => {
    expect(renderToStaticMarkup(<CardTitle level={3}>Policy</CardTitle>)).toMatch(/^<h3 /);
  });
});

describe("Card", () => {
  it("is a grey tile, not a border, and turns white with the tile radius inside a grey surface", () => {
    const classes = classesOf(renderToStaticMarkup(<Card>Facts</Card>), "card");

    expect(classes).toEqual(
      expect.arrayContaining([
        "surface-muted",
        "rounded-2xl",
        "in-data-[slot=card-group]:surface-card",
        "in-data-[slot=card-group]:rounded-lg",
        "in-data-[slot=collapsible-section]:surface-card",
        "in-data-[slot=card]:surface-card",
      ]),
    );
    expect(classes).not.toContain("border");
    expect(classes).not.toContain("bg-card");
  });

  it("tints the tile with a tone's or a brand family's light, and keeps that tint inside a group", () => {
    const toned = classesOf(renderToStaticMarkup(<Card tone="brand">Internal</Card>), "card");
    const coloured = classesOf(renderToStaticMarkup(<Card color="mauve">Visual</Card>), "card");

    expect(toned).toEqual(
      expect.arrayContaining([
        "surface-tone",
        "[--tone-light:var(--color-fieldtrip-orange-light)]",
      ]),
    );
    expect(toned).not.toContain("surface-muted");
    expect(toned).not.toContain("in-data-[slot=card-group]:surface-card");
    expect(coloured).toEqual(
      expect.arrayContaining(["surface-tone", "[--tone-light:var(--color-fieldtrip-mauve-light)]"]),
    );
  });

  it("fills the one emphasis card with its family's base, or ink when no family is set", () => {
    const blue = classesOf(
      renderToStaticMarkup(
        <Card color="blue" solid>
          Left now
        </Card>,
      ),
      "card",
    );
    const ink = classesOf(renderToStaticMarkup(<Card solid>Left now</Card>), "card");

    expect(blue).toEqual(
      expect.arrayContaining([
        "surface-solid",
        "[--tone:var(--color-fieldtrip-blue)]",
        "[--tone-on:var(--color-fieldtrip-on-blue)]",
      ]),
    );
    expect(ink).toContain("surface-solid");
    expect(ink.some((name) => name.startsWith("[--tone:"))).toBe(false);
    for (const classes of [blue, ink]) {
      expect(classes).not.toContain("surface-muted");
      expect(classes).not.toContain("surface-tone");
    }
  });

  it("keeps a link card flat on hover: an edge, no lift and no drop shadow", () => {
    const classes = classesOf(
      renderToStaticMarkup(
        <Card asChild>
          <a href="#campaign">Spring UGC push</a>
        </Card>,
      ),
      "card",
    ).join(" ");

    expect(classes).toContain("[a&,button&]:hover:control-edge");
    expect(classes).not.toContain("translate-y");
    expect(classes).not.toContain("shadow-subtle");
    expect(classes).toContain("[a&,button&]:hover:**:data-[slot=card-arrow]:bg-primary");
    expect(classes).not.toContain("border-input");
  });

  it("draws the edge, fills its arrow and takes the ring for its own CardLink only, not one in a nested card", () => {
    const classes = classesOf(renderToStaticMarkup(<Card>Campaigns</Card>), "card");
    const linkStates = classes.filter((name) => name.includes("[data-slot=card-link]:"));

    expect(linkStates).toEqual(
      expect.arrayContaining([
        "[&:has([data-slot=card-link]:hover):not(:has([data-slot=card]_[data-slot=card-link]:hover))]:control-edge",
        "[&:has([data-slot=card-link]:hover):not(:has([data-slot=card]_[data-slot=card-link]:hover))]:**:data-[slot=card-arrow]:bg-primary",
        "[&:has([data-slot=card-link]:focus-visible):not(:has([data-slot=card]_[data-slot=card-link]:focus-visible))]:focus-ring",
      ]),
    );
    for (const name of linkStates) {
      expect(name).toMatch(
        /^\[&:has\(\[data-slot=card-link\]:(hover|focus-visible)\):not\(:has\(\[data-slot=card\]_\[data-slot=card-link\]:\1\)\)\]:/,
      );
    }
  });
});

describe("CardGroup", () => {
  it("is one grey group whose padding keeps its tiles' corners concentric", () => {
    const classes = classesOf(renderToStaticMarkup(<CardGroup />), "card-group");

    expect(classes).toEqual(
      expect.arrayContaining(["surface-muted", "grid", "rounded-3xl", "p-2.5", "gap-2.5"]),
    );
  });
});

describe("CardLink", () => {
  it("rounds its hit area like the card it covers", () => {
    const classes = classesOf(
      renderToStaticMarkup(<CardLink href="#campaign">Spring UGC push</CardLink>),
      "card-link",
    );

    expect(classes).toEqual(
      expect.arrayContaining(["after:rounded-2xl", "in-data-[slot=card-group]:after:rounded-lg"]),
    );
  });
});

describe("CardArrow", () => {
  it("is a decorative 40px disc on the control fill whose ink comes from its own card", () => {
    const markup = renderToStaticMarkup(<CardArrow />);
    const classes = classesOf(markup, "card-arrow");

    expect(markup).toContain('aria-hidden="true"');
    expect(classes).toEqual(
      expect.arrayContaining(["size-control-md", "rounded-full", "bg-control"]),
    );
    expect(classes.filter((name) => name.startsWith("in-["))).toEqual([]);
  });
});

describe("RecordCard", () => {
  it("sets the name as a card heading that wraps to two lines before it ellipsizes", () => {
    const classes = classesOf(
      renderToStaticMarkup(<RecordCardHeader title="Cloud Paint spring launch" />),
      "card-title",
    );

    expect(classes).toEqual(expect.arrayContaining(["text-heading", "line-clamp-2"]));
    expect(classes).not.toContain("text-title-sm");
    expect(classes).not.toContain("whitespace-nowrap");
  });

  it("gives the media its own row with the menu, so the name starts on the card's left edge", () => {
    const header = (media?: ReactNode) =>
      renderToStaticMarkup(
        <RecordCardHeader
          media={media}
          title="Holiday gifting UGC"
          action={<button type="button" />}
        />,
      );
    const withMark = header(<RecordCardMark name="Glossier" />);

    expect(classesOf(withMark, "record-card-header")).toContain("flex-col");
    expect(withMark.indexOf('data-slot="card-action"')).toBeLessThan(
      withMark.indexOf('data-slot="card-title"'),
    );
    expect(header().indexOf('data-slot="card-action"')).toBeGreaterThan(
      header().indexOf('data-slot="card-title"'),
    );
  });

  it("draws its mark as an ink disc, the card's one dark accent", () => {
    const classes = classesOf(
      renderToStaticMarkup(<RecordCardMark name="Glossier" />),
      "record-card-mark",
    );

    expect(classes).toContain("bg-primary");
    expect(classes).toContain("rounded-full");
  });
});
