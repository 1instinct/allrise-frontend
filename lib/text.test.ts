import { toPlainParagraphs } from "./text";

describe("toPlainParagraphs", () => {
  it("returns [] for empty", () => {
    expect(toPlainParagraphs(null)).toEqual([]);
    expect(toPlainParagraphs("")).toEqual([]);
  });
  it("splits blank-line paragraphs", () => {
    expect(toPlainParagraphs("One\n\nTwo")).toEqual(["One", "Two"]);
  });
  it("turns block tags into paragraphs and strips the rest", () => {
    expect(
      toPlainParagraphs("<p>One <b>bold</b></p><p>Two&amp;co</p>")
    ).toEqual(["One bold", "Two&co"]);
  });
  it("drops script and style content", () => {
    expect(
      toPlainParagraphs("Hi<script>alert(1)</script><style>a{}</style>")
    ).toEqual(["Hi"]);
  });
  it("never produces markup from entities", () => {
    expect(toPlainParagraphs("&lt;img src=x&gt;")).toEqual(["<img src=x>"]);
  });
});
