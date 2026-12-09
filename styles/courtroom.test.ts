import { contrast, palette } from "./courtroom";

describe("palette contrast", () => {
  const pairs: [string, string, string][] = [
    ["robe on stock", palette.robe, palette.stock],
    ["stock on baize", palette.stock, palette.baize],
    ["robe on brass", palette.robe, palette.brass],
    ["stock on oxblood", palette.stock, palette.oxblood],
    ["robe on kraft", palette.robe, palette.kraft],
    ["brass on baize", palette.brass, palette.baize],
    ["oxblood on stock", palette.oxblood, palette.stock]
  ];
  it.each(pairs)("%s is at least 4.5:1", (_n, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
  it("matches the known black on white ratio", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 0);
  });
});
