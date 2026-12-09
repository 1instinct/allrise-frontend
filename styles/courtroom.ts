// Design tokens for the landing page and the campaign page.
// See docs/superpowers/specs/2026-12-09-frontend-design.md in dna-admin-experiments.
export const palette = {
  baize: "#123A2C",
  stock: "#F2F3EE",
  robe: "#101311",
  brass: "#D2A53A",
  oxblood: "#8B2C2C",
  kraft: "#C9A878"
} as const;

export const fonts = {
  display:
    '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif',
  body: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
} as const;

export const breakpoint = "760px";

const channel = (v: number) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};

const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (
    0.2126 * channel((n >> 16) & 255) +
    0.7152 * channel((n >> 8) & 255) +
    0.0722 * channel(n & 255)
  );
};

/** WCAG contrast ratio between two #rrggbb colors. */
export const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
