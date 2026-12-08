import { describe, expect, it } from "vitest";
import { cn } from "../src/lib/utils";

describe("cn", () => {
  it("keeps a type role next to a text colour", () => {
    for (const role of [
      "text-table",
      "text-heading",
      "text-wordmark",
      "text-title",
      "text-stat",
      "text-display",
    ]) {
      expect(cn(role, "text-muted-foreground")).toBe(`${role} text-muted-foreground`);
    }
  });

  it("lets a later type role, radius or shadow replace an earlier one", () => {
    expect(cn("text-sm", "text-table")).toBe("text-table");
    expect(cn("rounded-lg", "rounded-3xl")).toBe("rounded-3xl");
    expect(cn("shadow-hairline", "shadow-none")).toBe("shadow-none");
    expect(cn("shadow-raised", "shadow-elevated")).toBe("shadow-elevated");
    expect(cn("shadow-elevated", "shadow-overlay")).toBe("shadow-overlay");
    expect(cn("shadow-floating", "shadow-overlay")).toBe("shadow-overlay");
    expect(cn("ease-out", "ease-out-expo")).toBe("ease-out-expo");
  });

  it("lets a later control height replace an earlier one", () => {
    expect(cn("h-control-default", "h-control-md")).toBe("h-control-md");
    expect(cn("size-control-sm", "size-control-md")).toBe("size-control-md");
  });

  it("lets a later surface context or context fill replace an earlier one", () => {
    expect(cn("surface-muted", "surface-card")).toBe("surface-card");
    expect(cn("bg-muted", "bg-control")).toBe("bg-control");
    expect(cn("hover:bg-muted", "hover:bg-hover")).toBe("hover:bg-hover");
    expect(cn("ring-background", "ring-surface")).toBe("ring-surface");
  });
});
