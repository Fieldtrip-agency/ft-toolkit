import { describe, expect, it } from "vitest";
import { splitFileName } from "../src/components/file-name";

describe("splitFileName", () => {
  it("keeps the format apart so a long name is cut before it", () => {
    expect(splitFileName("Glossier - Balm Dotcom hook.mp4")).toEqual({
      base: "Glossier - Balm Dotcom hook",
      extension: ".mp4",
    });
  });

  it("splits at the last dot", () => {
    expect(splitFileName("cut.v2.final.mov")).toEqual({ base: "cut.v2.final", extension: ".mov" });
  });

  it("finds no format in a dotfile, a trailing dot, a name without one or a long tail", () => {
    for (const name of [".env", "draft.", "README", "taste test.final-version"]) {
      expect(splitFileName(name)).toEqual({ base: name, extension: "" });
    }
  });
});
