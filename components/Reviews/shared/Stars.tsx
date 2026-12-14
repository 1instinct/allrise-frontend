import React from "react";
import styled from "@emotion/styled";
import MuiRating from "@mui/material/Rating";
import { star } from "./tokens";

const SIZES = { xs: 13, sm: 16, md: 22, lg: 34 } as const;

export type StarsSize = keyof typeof SIZES;

const StyledRating = styled(MuiRating, {
  shouldForwardProp: (prop) => prop !== "$px"
})<{ $px: number }>`
  font-size: ${(p) => p.$px}px;
  vertical-align: middle;
  .MuiRating-iconFilled {
    color: ${star};
  }
  .MuiRating-iconEmpty {
    color: ${(p) => (p.theme.isDarkMode ? "#5a5a5a" : "#bdbdbd")};
  }
`;

interface StarsProps {
  value: number;
  size?: StarsSize;
  /** Overrides the default "4.5 out of 5 stars" label. */
  label?: string;
  className?: string;
}

/**
 * Display-only stars: MUI `Rating` read-only (a `role="img"` with one
 * label), rounded to the nearest half star. For input use `RatingInput`.
 */
export const Stars = ({ value, size = "md", label, className }: StarsProps) => {
  const rounded = Math.round((value || 0) * 10) / 10;
  const text = label || `${rounded} out of 5 stars`;
  return (
    <StyledRating
      $px={SIZES[size]}
      className={className}
      value={Math.round((value || 0) * 2) / 2}
      precision={0.5}
      max={5}
      readOnly
      getLabelText={() => text}
    />
  );
};

export default Stars;
