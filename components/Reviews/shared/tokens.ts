import type { Theme } from "@emotion/react";
import { css } from "@emotion/react";

/**
 * Colors and fonts for the review UI, read from the AllRise Emotion theme
 * (styles/theme.tsx). Contrast notes (WCAG AA): text colors are ≥ 4.5:1 on
 * the surface they sit on; stars and bars are ≥ 3:1 (non-text).
 */
type P = { theme: Theme };

const dark = (p: P) => !!p.theme.isDarkMode;

/** Body text. */
export const fg = (p: P) =>
  dark(p) ? p.theme.colors.white.primary : p.theme.colors.black.primary;
/** Secondary text (6.7:1 on white, 7:1+ on the dark surface). */
export const muted = (p: P) => (dark(p) ? "#b3b3b3" : "#5c5c5c");
export const border = (p: P) => (dark(p) ? "#3a3a3a" : "#e0e0e0");
export const strongBorder = (p: P) => (dark(p) ? "#8a8a8a" : "#8a8a8a");
/** Cards, sheets and dialogs. */
export const surface = (p: P) => (dark(p) ? "#1a1a1a" : "#ffffff");
/** Tracks, skeletons, image placeholders. */
export const subtle = (p: P) => (dark(p) ? "#2a2a2a" : "#f2f2f2");
/** Stars, histogram bars, the active step bar (graphics, ≥ 3:1). */
export const star = (p: P) =>
  dark(p) ? p.theme.colors.brand.secondary : "#d65e13";
/** Accent text ("Response from …", points), from the brand orange. */
export const accentText = (p: P) =>
  dark(p) ? p.theme.colors.brand.primary : "#a8490e";
/** Light accent wash behind pressed chips and the current item. */
export const accentWash = (p: P) =>
  dark(p) ? "rgba(255, 218, 23, 0.14)" : "rgba(237, 120, 47, 0.12)";
export const success = (p: P) => (dark(p) ? "#81c784" : "#2e7d32");
export const danger = (p: P) => (dark(p) ? "#ef9a9a" : "#c62828");
export const info = (p: P) => (dark(p) ? "#4fd3e0" : "#0b6f7a");

export const titleFont = (p: P) => p.theme.typography.titleSM.fontFamily;
export const bodyFont = "Roboto, Helvetica, Arial, sans-serif";

/** Keyboard focus ring shared by every review control. */
export const focusRing = (p: P) => css`
  &:focus {
    outline: none;
  }
  &:focus-visible {
    outline: 2px solid ${accentText(p)};
    outline-offset: 2px;
  }
`;

/** Visually hidden but read by screen readers. */
export const srOnly = css`
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
`;

/** Small uppercase mono label ("Next up", "Reason", eyebrows). */
export const eyebrowCss = (p: P) => css`
  margin: 0;
  font-family: ${titleFont(p)};
  font-size: 11px;
  line-height: 16px;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: ${muted(p)};
`;

export const mq = {
  sm: "@media (min-width: 640px)",
  md: "@media (min-width: 768px)",
  lg: "@media (min-width: 1024px)"
};
