import { RawSection, sectionsToBlocks } from "./landing";

const s = (o: Partial<RawSection>): RawSection => ({
  id: 1,
  section_type: "content",
  position: 1,
  is_visible: true,
  ...o
});

describe("sectionsToBlocks", () => {
  it("orders by position and drops hidden and unknown sections", () => {
    const blocks = sectionsToBlocks([
      s({ id: 2, position: 2, title: "B" }),
      s({ id: 1, position: 1, title: "A" }),
      s({ id: 3, position: 3, is_visible: false }),
      s({ id: 4, position: 4, section_type: "gallery" })
    ]);
    expect(blocks.map((b) => b.id)).toEqual([1, 2]);
  });

  it("builds a hero with a safe CTA", () => {
    const [b] = sectionsToBlocks([
      s({
        section_type: "hero",
        title: "Headline",
        content: "<p>Body</p>",
        settings: { cta_text: "Read", cta_link: "/card-box" }
      })
    ]);
    expect(b).toMatchObject({
      kind: "hero",
      title: "Headline",
      body: ["Body"],
      cta: { text: "Read", href: "/card-box" }
    });
  });

  it("drops an unsafe CTA link", () => {
    const [b] = sectionsToBlocks([
      s({
        section_type: "call_to_action",
        settings: { button_text: "Go", button_link: "javascript:alert(1)" }
      })
    ]);
    expect(b).toMatchObject({ kind: "cta", cta: null });
  });

  it("reads features and skips untitled ones", () => {
    const [b] = sectionsToBlocks([
      s({
        section_type: "features",
        settings: {
          features: [{ title: "One", description: "d" }, { description: "x" }]
        }
      })
    ]);
    expect(b).toMatchObject({ kind: "features", items: [{ title: "One" }] });
  });

  it("maps a custom campaign section and ignores other custom ones", () => {
    const blocks = sectionsToBlocks([
      s({
        id: 1,
        section_type: "custom",
        settings: { componentType: "campaign", campaign_slug: "card-box" }
      }),
      s({
        id: 2,
        section_type: "custom",
        settings: { componentType: "banner" }
      })
    ]);
    expect(blocks).toEqual([
      { kind: "campaign", id: 1, title: "", slug: "card-box" }
    ]);
  });

  it("returns [] for undefined", () => {
    expect(sectionsToBlocks(undefined)).toEqual([]);
  });
});
