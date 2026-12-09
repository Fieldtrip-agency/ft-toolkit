import { describe, expect, it } from "vitest";
import {
  listboxItemClassName,
  listboxPanelClassName,
  listboxSeparatorClassName,
} from "../src/internal/control-styles";
import {
  menuContentClassName,
  menuGroupClassName,
  menuItemClassName,
} from "../src/internal/menu-styles";

const classesOf = (className: string) => className.split(" ");

describe("Soft menu", () => {
  it("sets 36px rows in medium weight, the checked one semibold", () => {
    const item = classesOf(listboxItemClassName);

    expect(item).toContain("min-h-control-sm");
    expect(item).toContain("font-medium");
    expect(item).toContain("data-[state=checked]:font-semibold");
  });

  it("stacks rows with no gap, in groups too, on a panel at least 168px wide", () => {
    expect(classesOf(menuContentClassName)).toContain("min-w-48");
    expect(classesOf(menuContentClassName)).not.toContain("gap-0.5");
    expect(classesOf(menuGroupClassName)).not.toContain("gap-0.5");
  });

  it("runs the separator as wide as the row highlights", () => {
    const separator = classesOf(listboxSeparatorClassName);

    expect(separator).toContain("my-1.5");
    expect(separator).not.toContain("-mx-1");
  });

  it("lifts the panel with its shadow alone, no hairline ring", () => {
    expect(classesOf(listboxPanelClassName)).toContain("shadow-elevated");
    expect(listboxPanelClassName).not.toMatch(/ring-/);
  });

  it("fills a focused row with the context's hover fill", () => {
    expect(classesOf(menuItemClassName)).toContain("focus:bg-hover");
    expect(classesOf(menuItemClassName)).not.toContain("focus:bg-accent");
  });
});
