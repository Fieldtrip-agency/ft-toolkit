import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Tabs, TabsList } from "../src/components/tabs";

const TABS = [
  { value: "active", label: "Active" },
  { value: "closed", label: "Closed" },
];

function classesOf(markup: string, slot: string) {
  const tag = markup.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? "";
  return (tag.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");
}

describe("TabsList", () => {
  it("sets its pills at the control heights on the surface control fill", () => {
    const markup = renderToStaticMarkup(
      <Tabs defaultValue="active">
        <TabsList tabs={TABS} />
      </Tabs>,
    );

    expect(classesOf(markup, "tabs-trigger")).toContain("data-[size=default]:h-control-sm");
    expect(classesOf(markup, "tabs-trigger")).toContain("data-[size=sm]:h-control-xs");
    expect(classesOf(markup, "tabs-list")).toContain("bg-control");
  });
});
