import { BellIcon } from "lucide-react";
import type * as Radix from "radix-ui";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Badge } from "../src/components/badge";
import { Breadcrumb } from "../src/components/breadcrumb";
import { Calendar, CalendarDayButton } from "../src/components/calendar";
import { Chip } from "../src/components/chip";
import { Dialog, DialogContent, DialogTitle } from "../src/components/dialog";
import { IconButton } from "../src/components/icon-button";
import { InfoHint } from "../src/components/info-hint";
import { Pagination } from "../src/components/pagination";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../src/components/sheet";
import { TooltipProvider } from "../src/components/tooltip";

// A portal renders nothing on the server, so the dialog and sheet panels render in place here.
vi.mock("radix-ui", async (importOriginal) => {
  const radix = await importOriginal<typeof Radix>();
  return {
    ...radix,
    Dialog: { ...radix.Dialog, Portal: ({ children }: { children: React.ReactNode }) => children },
  };
});

describe("Badge asChild", () => {
  it("slots onto a link child", () => {
    const markup = renderToStaticMarkup(
      <Badge asChild variant="outline">
        <a href="#campaign">Spring launch</a>
      </Badge>,
    );

    expect(markup).toMatch(/^<a [^>]*data-slot="badge"[^>]*>Spring launch<\/a>$/);
  });

  it("puts the dot inside the slotted child", () => {
    const markup = renderToStaticMarkup(
      <Badge asChild variant="success" dot>
        <a href="#approved">Approved</a>
      </Badge>,
    );

    expect(markup).toMatch(/^<a [^>]*><span[^>]*data-slot="badge-dot"[^>]*><\/span>Approved<\/a>$/);
  });
});

describe("Badge neutral", () => {
  it("rests on the chip fill in muted text with a grey-2 dot, and hovers a step deeper as a link", () => {
    const markup = renderToStaticMarkup(
      <Badge variant="neutral" dot>
        Closed
      </Badge>,
    );
    const badgeClass = (markup.match(/^<span[^>]*class="([^"]*)"/)?.[1] ?? "").replaceAll(
      "&amp;",
      "&",
    );
    const dotClass = markup.match(/data-slot="badge-dot"[^>]*class="([^"]*)"/)?.[1] ?? "";

    expect(badgeClass).toContain("bg-chip");
    expect(badgeClass).toContain("text-muted-foreground");
    expect(badgeClass).toContain("[--tone-dot:var(--color-neutral)]");
    expect(badgeClass).toContain("[a&]:hover:bg-tone-pill-hover");
    expect(dotClass).toContain("bg-tone-dot");
  });
});

const classesOf = (markup: string, slot: string) =>
  (markup.match(new RegExp(`data-slot="${slot}"[^>]*class="([^"]*)"`))?.[1] ?? "")
    .replaceAll("&amp;", "&")
    .split(" ");

describe("Badge solid", () => {
  it("fills a status tone with its family's base and on-colour, warning included", () => {
    const success = renderToStaticMarkup(
      <Badge variant="success" solid dot>
        Now
      </Badge>,
    );
    const warning = renderToStaticMarkup(
      <Badge variant="warning" solid dot>
        Due
      </Badge>,
    );

    for (const markup of [success, warning]) {
      expect(classesOf(markup, "badge")).toEqual(
        expect.arrayContaining(["bg-tone", "text-tone-on"]),
      );
      expect(classesOf(markup, "badge")).not.toContain("bg-tone-pill");
      expect(classesOf(markup, "badge-dot")).toContain("bg-current");
    }
  });

  it("keeps the pill for neutral, orange and olive, whose base cannot carry 14px text", () => {
    const pills = [
      <Badge key="neutral" variant="neutral" solid>
        Closed
      </Badge>,
      <Badge key="orange" color="orange" solid>
        Brand
      </Badge>,
      <Badge key="olive" color="olive" solid>
        Archive
      </Badge>,
    ].map((badge) => classesOf(renderToStaticMarkup(badge), "badge"));

    for (const classes of pills) {
      expect(classes).not.toContain("bg-tone");
      expect(classes).not.toContain("text-tone-on");
    }
    expect(pills[1]).toContain("bg-tone-pill");
    expect(pills[2]).toContain("bg-tone-pill");
  });
});

describe("Badge tone", () => {
  it("rests a status or family badge on its pill with ink text", () => {
    const badges = [
      <Badge key="success" variant="success">
        Approved
      </Badge>,
      <Badge key="mauve" color="mauve">
        People
      </Badge>,
    ].map((badge) => classesOf(renderToStaticMarkup(badge), "badge"));

    for (const classes of badges) {
      expect(classes).toEqual(
        expect.arrayContaining([
          "bg-tone-pill",
          "text-foreground",
          "[a&]:hover:bg-tone-pill-hover",
        ]),
      );
    }
    expect(badges[1]).toContain("[--tone-pill:var(--color-fieldtrip-mauve-light)]");
  });

  it("gives a warning badge the brand yellow itself with an ink dot, since yellow's light sinks into cream", () => {
    const warning = renderToStaticMarkup(
      <Badge variant="warning" dot>
        Due
      </Badge>,
    );

    expect(classesOf(warning, "badge")).toEqual(
      expect.arrayContaining([
        "[--tone-pill:var(--color-fieldtrip-yellow)]",
        "[--tone-dot:var(--color-foreground)]",
      ]),
    );
    expect(classesOf(warning, "badge-dot")).toContain("bg-tone-dot");
  });

  it("sets every tone variable on each badge, so inside a tinted card or alert it never inherits the parent's", () => {
    const success = classesOf(
      renderToStaticMarkup(<Badge variant="success">Approved</Badge>),
      "badge",
    );

    for (const variable of [
      "tone",
      "tone-light",
      "tone-pill",
      "tone-pill-hover",
      "tone-dot",
      "tone-on",
    ]) {
      expect(
        success.some((name) => name.startsWith(`[--${variable}:`)),
        `a success badge sets --${variable}`,
      ).toBe(true);
    }
  });
});

describe("Badge secondary", () => {
  it("rests a tag on the chip fill, which holds on a hovered row, and hovers a step deeper as a link", () => {
    const markup = renderToStaticMarkup(<Badge variant="secondary">Beauty</Badge>);
    const badgeClass = (markup.match(/^<span[^>]*class="([^"]*)"/)?.[1] ?? "")
      .replaceAll("&amp;", "&")
      .split(" ");

    expect(badgeClass).toContain("bg-chip");
    expect(badgeClass).not.toContain("bg-muted");
    expect(badgeClass).toContain("[--tone-pill:var(--color-chip)]");
    expect(badgeClass).toContain("[a&]:hover:bg-tone-pill-hover");
  });
});

describe("IconButton", () => {
  const render = (node: React.ReactElement) =>
    renderToStaticMarkup(<TooltipProvider>{node}</TooltipProvider>);

  it("draws the unread dot inside the button, also as a link", () => {
    const button = render(
      <IconButton label="Notifications, 3 unread" indicator>
        <BellIcon />
      </IconButton>,
    );
    const link = render(
      <IconButton label="Notifications" indicator asChild>
        <a href="/notifications">
          <BellIcon />
        </a>
      </IconButton>,
    );

    expect(button).toMatch(/<button[^>]*>.*data-slot="icon-button-indicator".*<\/button>/);
    expect(link).toMatch(
      /<a [^>]*href="\/notifications"[^>]*>.*data-slot="icon-button-indicator".*<\/a>/,
    );
  });

  it("keeps the label as the accessible name when a longer tooltip is given", () => {
    const markup = render(
      <IconButton label="Rerun" tooltip="Client rules changed after this run" tone="warning">
        <BellIcon />
      </IconButton>,
    );

    expect(markup).toContain('aria-label="Rerun"');
    expect(markup).toContain('data-tone="warning"');
  });

  it("fills ink on hover and while its menu is open, whatever its variant", () => {
    const classesOf = (variant: "ghost" | "secondary" | "outline") =>
      buttonClassesOf(
        render(
          <IconButton label="More actions" variant={variant}>
            <BellIcon />
          </IconButton>,
        ),
      );

    for (const variant of ["ghost", "secondary", "outline"] as const) {
      expect(classesOf(variant)).toEqual(expect.arrayContaining(INK_HOVER));
      expect(classesOf(variant)).not.toContain("hover:text-foreground");
      expect(classesOf(variant)).not.toContain("hover:bg-accent");
    }
  });

  it("rests a warning button on the yellow pill and goes ink on hover", () => {
    const classes = buttonClassesOf(
      render(
        <IconButton label="Rerun" tone="warning">
          <BellIcon />
        </IconButton>,
      ),
    );

    expect(classes).toEqual(
      expect.arrayContaining([
        "bg-tone-pill",
        "[--tone-pill:var(--color-fieldtrip-yellow)]",
        "hover:bg-primary",
      ]),
    );
    expect(classes).not.toContain("hover:bg-tone-pill-hover");
  });

  it("names a dots menu in a tooltip at the row's 28px dots size, unless given an icon size", () => {
    const row = render(
      <IconButton variant="dots" label="Actions">
        <BellIcon />
      </IconButton>,
    );
    const header = render(
      <IconButton variant="dots" size="icon-sm" label="Actions">
        <BellIcon />
      </IconButton>,
    );

    expect(row).toContain('data-slot="tooltip-trigger"');
    expect(row).toContain('aria-label="Actions"');
    expect(buttonClassesOf(row)).toContain("size-7");
    expect(buttonClassesOf(header)).toContain("size-control-sm");
  });

  it("shows a count on the darkened brand orange, which holds white text", () => {
    const markup = render(
      <IconButton label="Filters, 3 applied" count={3}>
        <BellIcon />
      </IconButton>,
    );

    expect(markup).toMatch(/data-slot="icon-button-count"[^>]*>3<\/span>/);
    expect(classesOf(markup, "icon-button-count")).toEqual(
      expect.arrayContaining(["bg-brand-strong", "text-primary-foreground", "ring-surface"]),
    );
    expect(
      render(
        <IconButton label="Filters" count={0}>
          <BellIcon />
        </IconButton>,
      ),
    ).not.toContain("icon-button-count");
  });
});

const INK_HOVER = [
  "hover:bg-primary",
  "hover:text-primary-foreground",
  "hover:[&_svg]:text-primary-foreground",
  "data-[state=open]:bg-primary",
  "data-[state=open]:text-primary-foreground",
];

const buttonClassesOf = (markup: string) =>
  (markup.match(/<button[^>]*class="([^"]*)"/)?.[1] ?? "").replaceAll("&amp;", "&").split(" ");

describe("Icon-only controls", () => {
  const render = (node: React.ReactElement) =>
    renderToStaticMarkup(<TooltipProvider>{node}</TooltipProvider>);

  it("fills the close buttons of dialogs and sheets and a chip's remove with ink", () => {
    const dialog = render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Create client</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    const sheet = render(
      <Sheet open>
        <SheetContent showCloseButton>
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
          </SheetHeader>
        </SheetContent>
      </Sheet>,
    );
    const chip = render(<Chip onRemove={() => {}}>Skincare</Chip>);
    const closeOf = (markup: string) =>
      (markup.match(/<button[^>]*aria-label="Close"[^>]*>/)?.[0] ?? "").replaceAll("&amp;", "&");

    expect(closeOf(dialog)).toContain("hover:bg-primary");
    expect(closeOf(sheet)).toContain("hover:bg-primary");
    expect(classesOf(chip, "chip-remove")).toContain("hover:bg-primary");
    expect(classesOf(chip, "chip-remove")).not.toContain("hover:bg-foreground/8");
  });

  it("fills the breadcrumb's … menu with ink, as the round icon-only button it is", () => {
    const markup = render(
      <Breadcrumb links={[{ label: "Clients", href: "/clients" }]} page="Oura" />,
    );
    const ellipsis = (
      markup.match(/<button[^>]*aria-label="Show more breadcrumbs"[^>]*>/)?.[0] ?? ""
    ).replaceAll("&amp;", "&");

    expect(ellipsis).toContain('data-size="icon-xs"');
    expect(ellipsis).toContain("hover:bg-primary");
    expect(ellipsis).not.toContain("hover:bg-muted");
  });

  it("fills an InfoHint with ink and turns its icon white on hover", () => {
    const markup = render(
      <InfoHint label="What band position means">0% is the band minimum.</InfoHint>,
    );

    expect(classesOf(markup, "info-hint")).toEqual(
      expect.arrayContaining(["hover:bg-primary", "hover:[&_svg]:text-primary-foreground"]),
    );
    expect(classesOf(markup, "info-hint")).not.toContain("hover:bg-muted");
  });

  it("keeps calendar days and page numbers soft, and fills the current page with ink", () => {
    const day = renderToStaticMarkup(
      <CalendarDayButton
        day={
          { date: new Date(2027, 3, 21) } as React.ComponentProps<typeof CalendarDayButton>["day"]
        }
        modifiers={{}}
      >
        21
      </CalendarDayButton>,
    );
    const pagination = render(
      <Pagination page={2} pageSize={25} total={200} onPageChange={() => {}} />,
    );
    const pageButton = (label: string) =>
      (
        pagination.match(new RegExp(`<button[^>]*aria-label="${label}"[^>]*>`))?.[0] ?? ""
      ).replaceAll("&amp;", "&");

    expect(buttonClassesOf(day)).not.toContain("hover:bg-primary");
    expect(buttonClassesOf(day)).toContain("hover:bg-hover");
    expect(pageButton("Page 3")).not.toContain("hover:bg-primary");
    expect(pageButton("Page 2")).toContain('aria-current="page"');
    expect(pageButton("Page 2")).toContain(" bg-primary ");
    expect(pageButton("Next page")).toContain("hover:bg-primary");
  });

  it("names the calendar arrows in sentence case, as their tooltips show, unless an app relabels them", () => {
    const month = new Date(2027, 3, 1);
    const calendar = render(<Calendar mode="single" defaultMonth={month} />);
    const relabelled = render(
      <Calendar mode="single" defaultMonth={month} labels={{ labelNext: () => "Mois suivant" }} />,
    );

    expect(calendar).toContain('aria-label="Previous month"');
    expect(calendar).toContain('aria-label="Next month"');
    expect(calendar).not.toContain("Go to the");
    expect(relabelled).toContain('aria-label="Previous month"');
    expect(relabelled).toContain('aria-label="Mois suivant"');
  });
});
