import React from "react";
import Link from "next/link";
import styled from "@emotion/styled";
import { css, Theme } from "@emotion/react";
import MuiSkeleton from "@mui/material/Skeleton";
import {
  accentText,
  bodyFont,
  border,
  danger,
  eyebrowCss,
  fg,
  focusRing,
  muted,
  srOnly,
  strongBorder,
  subtle,
  surface,
  titleFont
} from "./tokens";

/**
 * Shared Emotion building blocks for the review UI, in the AllRise look:
 * mono uppercase titles, 12px radius buttons with the brand yellow
 * gradient, Roboto body text. Every control keeps a 44px target.
 */

export const SrOnly = styled.span`
  ${srOnly}
`;

export const Eyebrow = styled.p`
  ${(p) => eyebrowCss(p)}
`;

export type PillVariant = "primary" | "outline" | "ghost" | "danger";
export type PillSize = "sm" | "md";

interface PillProps {
  $variant?: PillVariant;
  $size?: PillSize;
  /** Grow to fill a flex row (composer footers). */
  $grow?: boolean;
  /** Full width (phones). */
  $block?: boolean;
}

const pillCss = (p: PillProps & { theme: Theme }) => css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-sizing: border-box;
  min-height: 44px;
  margin: 0;
  padding: 0 ${p.$size === "sm" ? 16 : 20}px;
  border: 2px solid transparent;
  border-radius: 12px;
  font-family: ${titleFont(p)};
  font-size: ${p.$size === "sm" ? 11 : 12}px;
  font-weight: normal;
  line-height: 1.2;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-decoration: none;
  text-align: center;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s, color 0.2s,
    box-shadow 0.2s;
  ${p.$grow ? "flex: 1 1 0; min-width: 0;" : ""}
  ${p.$block ? "width: 100%;" : ""}

  svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }

  &:disabled,
  &[aria-disabled="true"] {
    opacity: 0.5;
    cursor: not-allowed;
  }

  ${focusRing(p)}

  ${(() => {
    switch (p.$variant) {
      case "outline":
        return css`
          background: transparent;
          border-color: ${strongBorder(p)};
          color: ${fg(p)};
          &:hover:not(:disabled) {
            border-color: ${fg(p)};
          }
        `;
      case "ghost":
        return css`
          background: transparent;
          color: ${muted(p)};
          &:hover:not(:disabled) {
            background: ${subtle(p)};
            color: ${fg(p)};
          }
        `;
      case "danger":
        return css`
          background: transparent;
          color: ${danger(p)};
          &:hover:not(:disabled) {
            background: ${p.theme.isDarkMode
              ? "rgba(239, 154, 154, 0.12)"
              : "rgba(198, 40, 40, 0.08)"};
          }
        `;
      default:
        // Black text on the brand yellow: ≥ 12:1, where white is ~1.4:1.
        return css`
          background-image: radial-gradient(
            circle at 50% 100%,
            ${p.theme.colors.brand.primary},
            ${p.theme.colors.brand.secondary}
          );
          background-size: 100%;
          color: #000;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
          &:hover:not(:disabled) {
            background-size: 200%;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          }
        `;
    }
  })()}
`;

export const PillButton = styled.button<PillProps>`
  ${(p) => pillCss(p)}
`;
PillButton.defaultProps = { type: "button" };

const noTransient = (prop: string) => !prop.startsWith("$");

export const PillLink = styled(Link, {
  shouldForwardProp: noTransient
})<PillProps>`
  ${(p) => pillCss(p)}
`;

/** Inline text link in the review UI. */
export const TextLink = styled(Link)`
  color: ${fg};
  text-decoration: underline;
  text-underline-offset: 4px;
  border-radius: 2px;
  &:hover {
    color: ${accentText};
  }
  ${(p) => focusRing(p)}
`;

/* Form fields --------------------------------------------------------- */

export const FieldLabel = styled.label`
  display: block;
  margin: 0;
  font-family: ${titleFont};
  font-size: 11px;
  line-height: 16px;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${fg};
`;

const fieldCss = (p: { theme: Theme }) => css`
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-height: 44px;
  margin: 0;
  padding: 10px 12px;
  border: 1px solid ${strongBorder(p)};
  border-radius: 8px;
  background: ${surface(p)};
  color: ${fg(p)};
  font-family: ${bodyFont};
  font-size: 16px;
  line-height: 1.4;
  &::placeholder {
    color: ${muted(p)};
    opacity: 1;
  }
  &:focus {
    outline: none;
    border-color: ${accentText(p)};
    box-shadow: 0 0 0 2px ${accentText(p)}33;
  }
  &[aria-invalid="true"] {
    border-color: ${danger(p)};
  }
`;

export const TextInput = styled.input`
  ${(p) => fieldCss(p)}
`;

export const TextArea = styled.textarea`
  ${(p) => fieldCss(p)}
  resize: vertical;
`;

export const FieldHint = styled.p`
  margin: 0;
  font-family: ${bodyFont};
  font-size: 12px;
  line-height: 1.4;
  color: ${muted};
`;

export const ErrorText = styled.p<{ $size?: "sm" | "xs" }>`
  margin: 0;
  font-family: ${bodyFont};
  font-size: ${(p) => (p.$size === "xs" ? 12 : 14)}px;
  line-height: 1.4;
  color: ${danger};
`;

/* Text ----------------------------------------------------------------- */

export const BodyText = styled.p<{ $muted?: boolean; $size?: number }>`
  margin: 0;
  font-family: ${bodyFont};
  font-size: ${(p) => p.$size || 14}px;
  line-height: 1.5;
  color: ${(p) => (p.$muted ? muted(p) : fg(p))};
`;

/** Mono uppercase heading used for steps and page titles. */
export const TitleHeading = styled.h2<{ $size?: number; $center?: boolean }>`
  margin: 0;
  font-family: ${titleFont};
  font-size: ${(p) => p.$size || 18}px;
  font-weight: normal;
  line-height: 1.3;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${fg};
  overflow-wrap: anywhere;
  ${(p) => (p.$center ? "text-align: center;" : "")}
  &:focus {
    outline: none;
  }
`;

export const Badge = styled.span<{ $tone?: "accent" | "info" | "plain" }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  width: max-content;
  padding: 1px 6px;
  border: 1px solid
    ${(p) =>
      p.$tone === "info"
        ? p.theme.colors.blue.primary
        : p.$tone === "plain"
        ? border(p)
        : accentText(p)};
  border-radius: 4px;
  font-family: ${titleFont};
  font-size: 10.5px;
  line-height: 16px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${(p) =>
    p.$tone === "info"
      ? p.theme.isDarkMode
        ? "#4fd3e0"
        : "#0b6f7a"
      : p.$tone === "plain"
      ? muted(p)
      : accentText(p)};
`;

/* Skeleton ------------------------------------------------------------- */

export const Skeleton = ({
  width,
  height,
  radius = 6,
  style
}: {
  width?: number | string;
  height: number | string;
  radius?: number;
  style?: React.CSSProperties;
}) => (
  <MuiSkeleton
    variant="rectangular"
    animation="pulse"
    width={width}
    height={height}
    style={{ borderRadius: radius, ...style }}
  />
);

/* Page layout ---------------------------------------------------------- */

/** Centered page column for the review pages (/reviews, /review/*, account). */
export const PageContainer = styled.div`
  width: 100%;
  max-width: 1200px;
  box-sizing: border-box;
  margin: 0 auto;
  padding: 0 16px;
  font-family: ${bodyFont};
  color: ${fg};
  text-align: left;
`;

/** Bordered card surface. */
export const Card = styled.div`
  border: 1px solid ${border};
  border-radius: 16px;
  background: ${surface};
`;
