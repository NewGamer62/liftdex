import { describe, expect, it } from "vitest";
import { parseCardFormat } from "./card-format";

describe("parseCardFormat", () => {
  it("parses story format as 1080x1920", () => {
    expect(parseCardFormat("story")).toEqual({
      format: "story",
      width: 1080,
      height: 1920,
    });
  });

  it("parses square format as 1080x1080", () => {
    expect(parseCardFormat("square")).toEqual({
      format: "square",
      width: 1080,
      height: 1080,
    });
  });

  it("defaults og, null, undefined, and unknown values to 1200x630", () => {
    const expected = { format: "og", width: 1200, height: 630 };
    expect(parseCardFormat("og")).toEqual(expected);
    expect(parseCardFormat(null)).toEqual(expected);
    expect(parseCardFormat(undefined)).toEqual(expected);
    expect(parseCardFormat("banner")).toEqual(expected);
  });
});
