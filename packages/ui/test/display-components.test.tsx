import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Alert, AlertAction, AlertTitle } from "../src/components/alert";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "../src/components/avatar";
import { Badge } from "../src/components/badge";
import { InfoHint } from "../src/components/info-hint";
import { kbdVariants } from "../src/components/kbd";
import { PersonAvatar } from "../src/components/person-identity";
import { Prose } from "../src/components/prose";
import { StatusDot } from "../src/components/status-dot";
import { TooltipProvider } from "../src/components/tooltip";

describe("color on StatusDot and Badge", () => {
  it("paints the dot with the family's base instead of the tone", () => {
    const markup = renderToStaticMarkup(<StatusDot color="cyan" label="With People" />);

    expect(markup).toContain("bg-tone");
    expect(markup).toContain("[--tone:var(--color-fieldtrip-cyan)]");
    expect(markup).not.toContain("[--tone:var(--color-neutral)]");
  });

  it("sets the badge's family and drops the variant's fill", () => {
    const markup = renderToStaticMarkup(
      <Badge color="amber" dot>
        With Finance
      </Badge>,
    );

    expect(markup).toContain("[--tone:var(--color-fieldtrip-amber)]");
    expect(markup).not.toContain("bg-primary ");
    expect(markup).toContain('data-variant="default"');
  });
});

describe("PersonAvatar size", () => {
  it("takes Avatar's sizes and defaults to xs", () => {
    expect(renderToStaticMarkup(<PersonAvatar name="Ben Okafor" />)).toContain('data-size="xs"');
    expect(renderToStaticMarkup(<PersonAvatar name="Ben Okafor" size="md" />)).toContain(
      'data-size="md"',
    );
  });
});

describe("StatusDot description", () => {
  it("puts the line under the label in the label's column, not under the dot", () => {
    const markup = renderToStaticMarkup(
      <StatusDot label="Promotion for Tomás" description="Draft, effective Jul 1, 2027" />,
    );
    expect(markup).toContain("grid-cols-[auto_minmax(0,1fr)]");
    expect(markup).toMatch(/data-slot="status-dot-description" class="col-start-2 [^"]*">Draft/);
  });
});

describe("avatar stack", () => {
  it("paints overlapping discs opaque, so the avatar under one never shows through", () => {
    const markup = renderToStaticMarkup(
      <AvatarGroup>
        <Avatar>
          <AvatarFallback>BO</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+2</AvatarGroupCount>
      </AvatarGroup>,
    );
    const classOf = (slot: string) =>
      markup.match(new RegExp(`data-slot="${slot}" class="([^"]+)"`))?.[1];
    const opaqueFill = "bg-[color-mix(in_oklab,var(--foreground)_8%,var(--surface))]";
    expect(classOf("avatar-group-count")).toContain(opaqueFill);
    expect(classOf("avatar-group-count")).not.toMatch(/(^|\s)bg-[a-z-]+\/\d/);
    expect(classOf("avatar-fallback")).toContain(`in-data-[slot=avatar-group]:${opaqueFill}`);
  });
});

describe("InfoHint", () => {
  it("names the button with its label, not the hint", () => {
    const markup = renderToStaticMarkup(
      <TooltipProvider>
        <InfoHint label="What band position means">0% is the band minimum.</InfoHint>
      </TooltipProvider>,
    );

    expect(markup).toContain('aria-label="What band position means"');
    expect(markup).toContain('type="button"');
  });
});

describe("Kbd", () => {
  it("rounds every size to the sm radius role and keeps the sizes a step apart", () => {
    const classes = (size: "sm" | "default") => kbdVariants({ size }).split(" ");
    const height = (size: "sm" | "default") => classes(size).find((name) => name.startsWith("h-"));

    for (const size of ["sm", "default"] as const) {
      expect(classes(size).filter((name) => name.startsWith("rounded-"))).toEqual(["rounded-sm"]);
    }
    expect(height("default")).not.toBe(height("sm"));
  });
});

describe("Prose", () => {
  it("fills code with the surface's chip, so it shows on a grey card as well as on white", () => {
    const classes = renderToStaticMarkup(<Prose />)
      .match(/class="([^"]*)"/)?.[1]
      .replaceAll("&amp;", "&")
      .replaceAll("&gt;", ">")
      .split(" ");

    expect(classes).toEqual(
      expect.arrayContaining(["[&_:not(pre)>code]:bg-chip", "[&_pre]:bg-chip"]),
    );
    expect(classes?.filter((name) => name.endsWith(":bg-muted"))).toEqual([]);
  });
});

describe("Alert", () => {
  it("resets the white surface's fills, so its actions keep their pills inside a grey card", () => {
    const markup = renderToStaticMarkup(
      <Alert>
        <AlertTitle>Release to share</AlertTitle>
        <AlertAction>Share</AlertAction>
      </Alert>,
    );

    expect(markup).toContain("surface-card");
    expect(markup).not.toContain("bg-card");
  });
});
