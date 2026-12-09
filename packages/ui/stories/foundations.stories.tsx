import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useEffect, useState } from "react";
import { FIELDTRIP_COLORS, toneColorClassName } from "../src/internal/tone-styles";
import { cn } from "../src/lib/utils";

type TokenPair = readonly [token: string, textToken?: string];

const COLOR_GROUPS: ReadonlyArray<{ title: string; tokens: readonly TokenPair[] }> = [
  {
    title: "Surfaces",
    tokens: [
      ["background", "foreground"],
      ["card", "card-foreground"],
      ["popover", "popover-foreground"],
      ["muted", "muted-foreground"],
      ["chip", "foreground"],
    ],
  },
  {
    title: "Context fills: a surface sets them for its children (these are the values on white)",
    tokens: [["control"], ["hover"], ["surface"], ["track"]],
  },
  {
    title: "Actions",
    tokens: [
      ["primary", "primary-foreground"],
      ["secondary", "secondary-foreground"],
      ["accent", "accent-foreground"],
    ],
  },
  { title: "Text", tokens: [["foreground"], ["muted-foreground"], ["subtle-foreground"]] },
  { title: "Neutral status and brand decoration", tokens: [["neutral"], ["brand"]] },
  { title: "Lines", tokens: [["border"], ["input"], ["ring"]] },
  {
    title: "Canvas (sidebar)",
    tokens: [
      ["sidebar", "sidebar-foreground"],
      ["sidebar-accent", "sidebar-accent-foreground"],
      ["sidebar-border"],
    ],
  },
];

const GREY_LADDER = ["ink", "grey-1", "grey-2", "grey-3", "grey-4", "grey-5"] as const;

const TONES = ["success", "warning", "info", "destructive", "neutral", "brand"] as const;

const RADII = [
  ["rounded-sm", "6px. Checkbox, key"],
  ["rounded-md", "12px. Menu row, entity tile, tooltip"],
  ["rounded-lg", "18px. Menu, popover, a white tile in a group"],
  ["rounded-xl", "20px. Photo card, sheet, textarea, frame"],
  ["rounded-2xl", "26px. Card, tinted tile, collapsible"],
  ["rounded-3xl", "28px. Shell panel, dialog, a group of tiles"],
  ["rounded-full", "Controls, fields, badges, avatars"],
] as const;

const ELEVATIONS = [
  ["shadow-elevated", "Menus, listboxes, popovers, with no hairline ring"],
  ["shadow-floating", "Side sheet, selection bar, toast"],
  ["shadow-overlay", "Dialog"],
] as const;

const TYPE_ROLES = [
  ["text-display", "2,184", "SwissNow, fluid 44–64px. The one hero statement on a page"],
  ["text-title", "Creators", "SwissNow, fluid 36–54px. Page title"],
  ["text-stat", "1,412", "SwissNow, fluid 32–40px. A card figure"],
  ["text-wordmark", "Pool", "Diplomat, 38px. The app's name in the shell (AppShellTitle)"],
  ["text-title-sm", "Account settings", "SwissNow, fluid 28–34px. Section and dialog title"],
  ["text-stat-sm", "$4,200", "SwissNow, fluid 28–34px. A secondary figure"],
  ["text-heading", "Card and sheet title", "SwissNow, 24px. Card, sheet and collapsible title"],
  ["text-lead", "The paragraph under a hero", "18px. The paragraph under a hero"],
  ["text-base", "Reading text and a page description", "16px. Reading text"],
  ["text-item", "A list row's title", "15px. A list row's title"],
  ["text-sm", "Body, controls, captions and badges", "14px. Default, and the floor"],
  ["text-table", "Table cells", "14px. Rows in a table"],
] as const;

const FACES = [
  {
    name: "SwissNow",
    className: "text-title",
    token: "--font-display",
    use: "Every display role: heading, stat-sm, title-sm, title, stat and display, at weight 400.",
  },
  {
    name: "Diplomat",
    className: "text-wordmark",
    token: "--font-serif",
    use: "The app's wordmark in the shell (text-wordmark, AppShellTitle) and nothing else.",
  },
  {
    name: "Geist",
    className: "text-lead font-medium",
    token: "--font-sans",
    use: "All interface text: body, labels, controls, tables and menus, at 400, 500 and 600.",
  },
] as const;

const GAPS = [
  ["--gap-xs", "A label and its hint"],
  ["--gap-sm", "An icon and its text, a group of buttons"],
  ["--gap-md", "Items of a list"],
  ["--gap-lg", "Blocks inside a card or form"],
  ["--gap-xl", "Groups of blocks"],
] as const;

const DURATIONS = [
  ["--duration-fast", "150ms. Hover and press"],
  ["--duration-base", "200ms. Menus, dialogs, tabs"],
  ["--duration-slow", "400ms. Sheets, the sidebar, height changes, a card's lift"],
] as const;

// The white swatches sit on the grey canvas, as the shell's white panels do: on the white page their
// edges and faint shadows vanish.
const CANVAS_ROW_CLASS = "flex w-fit flex-wrap gap-6 rounded-3xl bg-sidebar p-6";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-sm font-medium">{title}</h3>
      {children}
    </section>
  );
}

function Swatch({ token, textToken }: { token: string; textToken?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div
        className="flex h-20 w-44 items-end rounded-lg border p-4 text-sm font-medium"
        style={{
          background: `var(--${token})`,
          color: textToken ? `var(--${textToken})` : undefined,
        }}
      >
        {textToken ? "Aa" : null}
      </div>
      <code className="text-sm text-muted-foreground">--{token}</code>
    </div>
  );
}

// Read from the page, so the hex shown is the one theme.css ships.
function useTokenValue(token: string) {
  const [value, setValue] = useState("");
  useEffect(() => {
    setValue(getComputedStyle(document.documentElement).getPropertyValue(token).trim());
  }, [token]);
  return value;
}

function TokenValue({ token }: { token: string }) {
  return <code className="text-sm text-muted-foreground">{useTokenValue(token)}</code>;
}

function FamilySwatch({ family }: { family: string }) {
  const base = `--color-fieldtrip-${family}`;
  return (
    <div className="flex w-44 flex-col gap-1.5">
      <div className="flex h-20 overflow-hidden rounded-lg">
        <div
          className="flex flex-1 items-end p-4 text-sm font-medium"
          style={{ background: `var(${base})`, color: `var(--color-fieldtrip-on-${family})` }}
        >
          Aa
        </div>
        <div
          className="flex flex-1 items-end p-4 text-sm font-medium text-foreground"
          style={{ background: `var(${base}-light)` }}
        >
          Aa
        </div>
      </div>
      <span className="text-sm font-medium">{family}</span>
      <span className="flex gap-2">
        <TokenValue token={base} />
        <TokenValue token={`${base}-light`} />
      </span>
    </div>
  );
}

function LadderSwatch({ step }: { step: string }) {
  const token = `--color-fieldtrip-${step}`;
  return (
    <div className="flex w-44 flex-col gap-1.5">
      <div className="h-20 rounded-lg border" style={{ background: `var(${token})` }} />
      <span className="text-sm font-medium">{step}</span>
      <TokenValue token={token} />
    </div>
  );
}

const meta = {
  title: "Foundations",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Colors: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      {COLOR_GROUPS.map(({ title, tokens }) => (
        <Section key={title} title={title}>
          <div className="flex flex-wrap gap-4">
            {tokens.map(([token, textToken]) => (
              <Swatch key={token} token={token} textToken={textToken} />
            ))}
          </div>
        </Section>
      ))}
      <Section title="Tones: a toned surface reads its brand family; a pill takes the light tint, or the base where the light sinks into cream. Brand is decoration, never a status">
        <div className="flex flex-wrap gap-4">
          {TONES.map((tone) => (
            <div key={tone} className={cn("flex w-44 flex-col gap-2", toneColorClassName[tone])}>
              <div className="flex h-20 flex-col justify-end gap-1.5 rounded-lg bg-tone-pill p-4 text-sm font-medium text-foreground">
                <span className="size-1.5 rounded-full bg-tone-dot" />
                {tone}
              </div>
              <div className="surface-tone flex min-h-28 flex-col justify-end gap-0.5 rounded-2xl p-5">
                <span className="text-sm font-medium">Tile</span>
                <span className="text-sm text-subtle-foreground">Every text is ink</span>
              </div>
              <code className="text-sm text-muted-foreground">--{tone}</code>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Fieldtrip brand palette: 21 families, each a base with its on-colour and a light tint with ink. Apps pick one through a color prop">
        <div className="flex flex-wrap gap-4">
          {FIELDTRIP_COLORS.map((family) => (
            <FamilySwatch key={family} family={family} />
          ))}
        </div>
      </Section>
      <Section title="Grey ladder: every neutral fill and line is one of these steps">
        <div className="flex flex-wrap gap-4">
          {GREY_LADDER.map((step) => (
            <LadderSwatch key={step} step={step} />
          ))}
        </div>
      </Section>
    </div>
  ),
};

export const Typography: Story = {
  render: () => (
    <div className="flex flex-col divide-y">
      {TYPE_ROLES.map(([role, sample, use]) => (
        <div
          key={role}
          className="grid grid-cols-[8rem_minmax(0,1fr)] items-baseline gap-x-6 gap-y-1 py-4 sm:grid-cols-[8rem_1fr_14rem]"
        >
          <code className="text-sm text-muted-foreground">{role}</code>
          <span className={`${role} tabular-nums`}>{sample}</span>
          <span className="col-start-2 text-sm text-subtle-foreground sm:col-start-auto">
            {use}
          </span>
        </div>
      ))}
    </div>
  ),
};

export const Faces: Story = {
  render: () => (
    <div className="flex flex-col divide-y">
      {FACES.map(({ name, className, token, use }) => (
        <div
          key={name}
          className="grid grid-cols-[8rem_minmax(0,1fr)] items-baseline gap-x-6 gap-y-1 py-6 lg:grid-cols-[8rem_1fr_20rem]"
        >
          <code className="text-sm text-muted-foreground">{token}</code>
          <span className={className}>{name}</span>
          <span className="col-start-2 text-sm text-subtle-foreground lg:col-start-auto">
            {use}
          </span>
        </div>
      ))}
    </div>
  ),
};

export const Radius: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <div className={CANVAS_ROW_CLASS}>
        {RADII.map(([radius, use]) => (
          <div key={radius} className="flex w-32 flex-col items-center gap-2 text-center">
            <div className={`size-20 border border-border bg-card ${radius}`} />
            <code className="text-sm text-muted-foreground">{radius}</code>
            <span className="text-sm text-subtle-foreground">{use}</span>
          </div>
        ))}
      </div>
      <Section title="Nesting: inner radius = outer radius − padding (rounded-lg panel, p-1.5, rounded-md items)">
        <div className="flex w-56 flex-col rounded-lg border border-border bg-popover p-1.5 shadow-elevated">
          {["Edit", "Duplicate", "Archive"].map((label, index) => (
            <div
              key={label}
              className={`rounded-md px-3 py-2 text-sm ${index === 0 ? "bg-muted" : ""}`}
            >
              {label}
            </div>
          ))}
        </div>
      </Section>
      <Section title="A group of tiles: rounded-3xl, p-2.5 and gap-2.5, so its rounded-lg tiles stay concentric">
        <div className="surface-muted grid w-full max-w-md grid-cols-2 gap-2.5 rounded-3xl p-2.5">
          {["Followers", "Engagement", "Posts", "Reach"].map((label) => (
            <div key={label} className="surface-card rounded-lg p-(--item-padding-x) text-sm">
              {label}
            </div>
          ))}
        </div>
      </Section>
    </div>
  ),
};

export const Elevation: Story = {
  render: () => (
    <div className={CANVAS_ROW_CLASS}>
      {ELEVATIONS.map(([elevation, use]) => (
        <div key={elevation} className="flex w-36 flex-col items-center gap-2 text-center">
          <div className={`size-24 rounded-xl bg-card ${elevation}`} />
          <code className="text-sm text-muted-foreground">{elevation}</code>
          <span className="text-sm text-subtle-foreground">{use}</span>
        </div>
      ))}
    </div>
  ),
};

export const Spacing: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {GAPS.map(([gap, use]) => (
        <div key={gap} className="grid grid-cols-[8rem_6rem_1fr] items-center gap-6">
          <code className="text-sm text-muted-foreground">{gap}</code>
          <div className="h-4 rounded-sm bg-primary" style={{ width: `var(${gap})` }} />
          <span className="text-sm text-subtle-foreground">{use}</span>
        </div>
      ))}
    </div>
  ),
};

export const Motion: Story = {
  render: function MotionDemo() {
    const [moved, setMoved] = useState(false);
    return (
      <div className="flex flex-col gap-6">
        <button
          type="button"
          onClick={() => setMoved((value) => !value)}
          className="w-fit rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground"
        >
          Play
        </button>
        {DURATIONS.map(([duration, use]) => (
          <div key={duration} className="grid grid-cols-[9rem_20rem_1fr] items-center gap-6">
            <code className="text-sm text-muted-foreground">{duration}</code>
            <div className="h-8 rounded-full bg-muted p-1">
              <div
                className="size-6 rounded-full bg-primary transition-transform ease-out-expo"
                style={{
                  transitionDuration: `var(${duration})`,
                  transform: moved ? "translateX(18rem)" : "none",
                }}
              />
            </div>
            <span className="text-sm text-subtle-foreground">{use}</span>
          </div>
        ))}
        <p className="max-w-prose text-sm text-subtle-foreground">
          Easing is ease-out-expo: fast start, soft landing. Elements enter from an already-visible
          state (fade with a 2–4px shift or a 0.97 scale), never a bounce. Reduced motion clamps
          every duration.
        </p>
      </div>
    );
  },
};
