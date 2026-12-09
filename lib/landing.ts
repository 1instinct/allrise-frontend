import { safeHref } from "./crowdfunding";
import { toPlainParagraphs } from "./text";

export interface RawSection {
  id: number;
  title?: string | null;
  section_type: string;
  content?: string | null;
  position: number;
  is_visible: boolean;
  settings?: Record<string, any> | null;
}

export type Block =
  | { kind: "hero"; id: number; title: string; body: string[]; cta: Cta | null }
  | {
      kind: "features";
      id: number;
      title: string;
      body: string[];
      items: { title: string; description: string }[];
    }
  | { kind: "text"; id: number; title: string; body: string[] }
  | { kind: "cta"; id: number; title: string; body: string[]; cta: Cta | null }
  | { kind: "campaign"; id: number; title: string; slug: string };

export interface Cta {
  text: string;
  href: string;
}

const cta = (text: unknown, link: unknown): Cta | null => {
  const href = safeHref(typeof link === "string" ? link : null);
  const label = typeof text === "string" ? text.trim() : "";
  return href && label ? { text: label, href } : null;
};

const asString = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Turns the homepage sections API into the blocks the landing page can draw. */
export const sectionsToBlocks = (sections: RawSection[] | undefined): Block[] =>
  (sections || [])
    .filter((s) => s.is_visible !== false)
    .sort((a, b) => a.position - b.position)
    .flatMap((s): Block[] => {
      const settings = s.settings || {};
      const base = {
        id: s.id,
        title: asString(s.title),
        body: toPlainParagraphs(s.content)
      };
      switch (s.section_type) {
        case "hero":
          return [
            {
              kind: "hero",
              ...base,
              cta: cta(settings.cta_text, settings.cta_link)
            }
          ];
        case "features": {
          const items = Array.isArray(settings.features)
            ? settings.features
                .map((f: any) => ({
                  title: asString(f?.title),
                  description: asString(f?.description)
                }))
                .filter((f: any) => f.title)
            : [];
          return [{ kind: "features", ...base, items }];
        }
        case "content":
          return [{ kind: "text", ...base }];
        case "call_to_action":
          return [
            {
              kind: "cta",
              ...base,
              cta: cta(settings.button_text, settings.button_link)
            }
          ];
        case "custom":
          if (
            settings.componentType === "campaign" &&
            typeof settings.campaign_slug === "string" &&
            settings.campaign_slug
          ) {
            return [
              {
                kind: "campaign",
                id: s.id,
                title: base.title,
                slug: settings.campaign_slug
              }
            ];
          }
          return [];
        default:
          return [];
      }
    });
