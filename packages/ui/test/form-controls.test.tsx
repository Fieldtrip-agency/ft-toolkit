import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Badge } from "../src/components/badge";
import {
  Combobox,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxInput,
} from "../src/components/combobox";
import { DatePicker } from "../src/components/date-picker";
import { FieldLabel } from "../src/components/field";
import { Input } from "../src/components/input";
import { InputGroup, InputGroupInput } from "../src/components/input-group";
import { MultiSelectPopover } from "../src/components/multi-select-popover";
import { RadioGroup, RadioGroupItem } from "../src/components/radio-group";
import { Select, SelectTrigger, SelectValue } from "../src/components/select";
import { Switch } from "../src/components/switch";
import { Textarea } from "../src/components/textarea";
import { TooltipProvider } from "../src/components/tooltip";

function attributesOf(markup: string, slot: string): string {
  return markup.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? "";
}

function classesOf(markup: string, slot: string): string[] {
  return (attributesOf(markup, slot).match(/class="([^"]*)"/)?.[1] ?? "")
    .replaceAll("&amp;", "&")
    .split(" ");
}

function trigger(variant?: "default" | "ghost" | "badge", tone?: "warning") {
  return renderToStaticMarkup(
    <Select defaultValue="approved">
      {variant === "badge" ? (
        <SelectTrigger variant="badge" tone={tone} aria-label="Status">
          <SelectValue />
        </SelectTrigger>
      ) : (
        <SelectTrigger variant={variant} aria-label="Status">
          <SelectValue />
        </SelectTrigger>
      )}
    </Select>,
  );
}

const INVALID_AT_REST =
  "aria-invalid:not-focus-visible:not-data-[state=open]:not-aria-expanded:field-invalid";

describe("Filled fields", () => {
  it("rest on the control fill, hover to accent and turn white with an ink edge when focused or open", () => {
    const fields = {
      input: classesOf(renderToStaticMarkup(<Input aria-label="Email" />), "input"),
      textarea: classesOf(renderToStaticMarkup(<Textarea aria-label="Notes" />), "textarea"),
      select: classesOf(trigger(), "select-trigger"),
      datePicker: (
        renderToStaticMarkup(<DatePicker value="" onChange={() => {}} />).match(
          /<button[^>]*class="([^"]*)"/,
        )?.[1] ?? ""
      ).split(" "),
    };

    for (const classes of Object.values(fields)) {
      expect(classes).toEqual(
        expect.arrayContaining([
          "bg-control",
          "hover:control-edge",
          "focus-visible:focus-field",
          INVALID_AT_REST,
        ]),
      );
      expect(classes).not.toContain("hover:bg-accent");
      expect(classes).not.toContain("border-input");
      expect(classes).not.toContain("focus-visible:focus-ring");
    }
  });

  it("puts the surface on an InputGroup and none on the input inside it", () => {
    const markup = renderToStaticMarkup(
      <InputGroup>
        <InputGroupInput aria-label="Profile link" />
      </InputGroup>,
    );
    const group = classesOf(markup, "input-group");
    const control = classesOf(markup, "input-group-control");

    expect(group).toEqual(
      expect.arrayContaining([
        "bg-control",
        "hover:control-edge",
        "has-[[data-slot=input-group-control]:focus-visible]:focus-field",
      ]),
    );
    expect(control).toContain("bg-transparent");
    expect(control.filter((name) => /focus-field|field-invalid|hover:bg-/.test(name))).toEqual([]);
  });

  it("rests the chips in a ComboboxChips field on the fill around it, so they hold in a grey group, and on the chip fill once it turns white", () => {
    const markup = renderToStaticMarkup(
      <Combobox multiple items={["TikTok"]}>
        <ComboboxChips>
          <ComboboxChipsInput aria-label="Platforms" />
        </ComboboxChips>
      </Combobox>,
    );

    expect(classesOf(markup, "combobox-chips")).toEqual(
      expect.arrayContaining([
        "bg-control",
        "[--chip:var(--surface)]",
        "has-[input:focus-visible]:focus-field",
        "has-[input:focus-visible]:[--chip:var(--color-chip)]",
      ]),
    );
  });

  it("draws no hover edge on a read-only field at rest, and keeps the focus edge once focused or open", () => {
    const readOnlyAtRest =
      "read-only:not-disabled:not-focus-visible:not-data-[state=open]:not-aria-expanded:hover:shadow-none";
    const input = classesOf(
      renderToStaticMarkup(<Input aria-label="Current pay" readOnly />),
      "input",
    );
    const textarea = classesOf(
      renderToStaticMarkup(<Textarea aria-label="Notes" readOnly />),
      "textarea",
    );
    const group = classesOf(
      renderToStaticMarkup(
        <InputGroup>
          <InputGroupInput aria-label="Profile link" readOnly />
        </InputGroup>,
      ),
      "input-group",
    );

    expect(input).toContain(readOnlyAtRest);
    expect(textarea).toContain(readOnlyAtRest);
    expect(group).toContain(
      "has-[[data-slot=input-group-control]:read-only:not(:disabled):not(:focus-visible):not([aria-expanded=true])]:hover:shadow-none",
    );
    for (const classes of [input, textarea, group]) {
      expect(classes.filter((name) => /read-only.*hover:shadow-none/.test(name))).toHaveLength(1);
    }
  });
});

describe("SelectTrigger", () => {
  it("is a filled field by default", () => {
    const markup = trigger();

    expect(attributesOf(markup, "select-trigger")).toContain('data-variant="default"');
    expect(classesOf(markup, "select-trigger")).toEqual(
      expect.arrayContaining(["bg-control", "rounded-full", INVALID_AT_REST]),
    );
    expect(classesOf(markup, "select-trigger")).not.toContain("border-input");
  });

  it("draws a badge without the field border for variant badge", () => {
    const classes = classesOf(trigger("badge"), "select-trigger");

    expect(classes).toContain("text-sm");
    expect(classes).not.toContain("border-input");
    expect(classes).not.toContain("min-w-36");
  });

  it("rests an untoned status picker on the chip fill, as the neutral Badge, so it holds on a hovered row", () => {
    const classes = classesOf(trigger("badge"), "select-trigger");

    expect(classes).toContain("bg-chip");
    expect(classes).toContain("text-muted-foreground");
    expect(classes).toContain("hover:bg-tone-pill-hover");
    expect(classes).toContain("[--tone-pill:var(--color-chip)]");
    expect(classes).not.toContain("bg-muted");
  });

  it("keeps a status picker's chevron at its text colour, never dimmed below 3:1", () => {
    expect(classesOf(trigger("badge"), "select-trigger")).not.toContain(
      "[&>svg:last-child]:opacity-60",
    );
    expect(classesOf(trigger("badge", "warning"), "select-trigger")).toContain("bg-tone-pill");
    expect(classesOf(trigger("badge", "warning"), "select-trigger")).not.toContain(
      "[&>svg:last-child]:opacity-60",
    );
  });

  it("is as tall as the Badge it imitates", () => {
    const badgeHeight = classesOf(renderToStaticMarkup(<Badge>Done</Badge>), "badge").find((name) =>
      /^h-/.test(name),
    );

    expect(badgeHeight).toBeDefined();
    expect(classesOf(trigger("badge"), "select-trigger")).toContain(
      `data-[size=default]:${badgeHeight}`,
    );
  });

  it("draws no border or fill at rest for variant ghost", () => {
    const classes = classesOf(trigger("ghost"), "select-trigger");

    expect(classes).not.toContain("border-input");
    expect(classes).not.toContain("bg-card");
    expect(classes).toContain("hover:bg-hover");
  });
});

describe("MultiSelectPopover", () => {
  const render = (size?: "sm" | "default") =>
    renderToStaticMarkup(
      <MultiSelectPopover
        placeholder="Department"
        options={[{ value: "creative", label: "Creative" }]}
        selectedValues={[]}
        onChange={() => {}}
        size={size}
      />,
    );

  it("matches form and toolbar controls unless asked", () => {
    expect(render()).toContain('data-size="default"');
  });

  it("takes the compact height with size sm", () => {
    expect(render("sm")).toContain('data-size="sm"');
  });
});

describe("ComboboxChips", () => {
  it("follows the control height tokens, as every other field", () => {
    const markup = renderToStaticMarkup(
      <Combobox multiple items={["TikTok"]}>
        <ComboboxChips>
          <ComboboxChipsInput aria-label="Platforms" />
        </ComboboxChips>
      </Combobox>,
    );
    const classes = classesOf(markup, "combobox-chips");

    expect(classes).toContain("min-h-control-default");
    expect(classes).toContain("data-[size=sm]:min-h-control-sm");
  });
});

describe("ComboboxInput", () => {
  it("names its chevron and its clear button, each with a tooltip", () => {
    const markup = renderToStaticMarkup(
      <TooltipProvider>
        <Combobox items={["TikTok"]} defaultValue="TikTok">
          <ComboboxInput aria-label="Platform" showClear />
        </Combobox>
      </TooltipProvider>,
    );
    const tooltipClosed = 'data-state="closed"';

    expect(attributesOf(markup, "input-group-button")).toContain('aria-label="Show options"');
    expect(attributesOf(markup, "input-group-button")).toContain(tooltipClosed);
    expect(attributesOf(markup, "combobox-clear")).toContain('aria-label="Clear selection"');
    expect(attributesOf(markup, "combobox-clear")).toContain(tooltipClosed);
  });
});

describe("FieldLabel", () => {
  it("marks a required field without announcing the asterisk", () => {
    const markup = renderToStaticMarkup(<FieldLabel required>Work email</FieldLabel>);

    expect(attributesOf(markup, "field-required")).toContain('aria-hidden="true"');
  });

  it("adds no marker by default", () => {
    expect(renderToStaticMarkup(<FieldLabel>Work email</FieldLabel>)).not.toContain(
      "field-required",
    );
  });
});

describe("Switch", () => {
  it("exposes its size and role", () => {
    const markup = renderToStaticMarkup(<Switch size="sm" aria-label="Slack updates" />);

    expect(attributesOf(markup, "switch")).toContain('data-size="sm"');
    expect(attributesOf(markup, "switch")).toContain('role="switch"');
  });
});

describe("RadioGroup", () => {
  it("renders radios inside a radiogroup", () => {
    const markup = renderToStaticMarkup(
      <RadioGroup defaultValue="increase" aria-label="Request type">
        <RadioGroupItem value="increase" aria-label="Increase" />
        <RadioGroupItem value="promotion" aria-label="Promotion" />
      </RadioGroup>,
    );

    expect(attributesOf(markup, "radio-group")).toContain('role="radiogroup"');
    expect(markup.match(/role="radio"/g)).toHaveLength(2);
    expect(markup).toContain('aria-checked="true"');
  });
});
