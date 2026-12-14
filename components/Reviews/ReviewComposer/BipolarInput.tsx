import React, { useRef } from "react";
import styled from "@emotion/styled";
import { bipolarMidLabel } from "../../../lib/reviews";
import type { ReviewQuestion } from "../../../types/reviews";
import {
  bodyFont,
  border,
  danger,
  fg,
  focusRing,
  muted,
  strongBorder,
  surface
} from "../shared/tokens";

interface BipolarInputProps {
  question: ReviewQuestion;
  value: number | null | undefined;
  onChange: (value: number) => void;
  labelId: string;
  describedBy?: string;
  invalid?: boolean;
}

const POSITIONS = [1, 2, 3, 4, 5];

const Group = styled.div<{ $invalid?: boolean }>`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 4px;
  border-radius: 10px;
  ${(p) => (p.$invalid ? `box-shadow: 0 0 0 1px ${danger(p)};` : "")}
`;

const Segment = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  margin: 0;
  padding: 6px 4px;
  border: 1px solid ${border};
  border-radius: 8px;
  background: ${surface};
  font-family: ${bodyFont};
  font-size: 11.5px;
  line-height: 1.2;
  text-align: center;
  color: ${muted};
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s, color 0.2s;
  &:hover {
    border-color: ${strongBorder};
    color: ${fg};
  }
  &[aria-checked="true"] {
    border-color: ${(p) => p.theme.colors.brand.secondary};
    background: ${(p) => p.theme.colors.brand.primary};
    color: #000;
  }
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.6;
  }
  ${(p) => focusRing(p)}
`;

/**
 * Five-step segmented radiogroup for a two-ended question such as Fit
 * ("Runs small" … "Runs large"). The middle reads "True to size" for `fit`
 * only. Roving tabindex; Left/Right/Up/Down/Home/End move and select.
 */
export const BipolarInput = ({
  question,
  value,
  onChange,
  labelId,
  describedBy,
  invalid
}: BipolarInputProps) => {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const low = question.low_label || "Low";
  const high = question.high_label || "High";
  const mid = bipolarMidLabel(question);
  const selected = value && value >= 1 && value <= 5 ? value : 0;
  const tabbable = selected ? selected - 1 : 0;

  const visibleLabel = (position: number) => {
    if (position === 1) return low;
    if (position === 5) return high;
    if (position === 3) return mid;
    return null;
  };

  const accessibleLabel = (position: number) => {
    const text = visibleLabel(position);
    return text ? `${position} of 5, ${text}` : `${position} of 5`;
  };

  const select = (position: number) => {
    const clamped = Math.max(1, Math.min(5, position));
    refs.current[clamped - 1]?.focus();
    if (clamped !== selected) onChange(clamped);
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    position: number
  ) => {
    let next: number | null = null;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = position + 1;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = position - 1;
        break;
      case "Home":
        next = 1;
        break;
      case "End":
        next = 5;
        break;
      default:
        return;
    }
    event.preventDefault();
    // Keep the PDP's window-level arrow-key product navigation out of it.
    event.stopPropagation();
    select(next);
  };

  return (
    <Group
      role="radiogroup"
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      aria-orientation="horizontal"
      $invalid={invalid}
    >
      {POSITIONS.map((position) => {
        const text = visibleLabel(position);
        return (
          <Segment
            key={position}
            ref={(el) => {
              refs.current[position - 1] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected === position}
            aria-label={accessibleLabel(position)}
            tabIndex={position - 1 === tabbable ? 0 : -1}
            onClick={() => select(position)}
            onKeyDown={(event) => handleKeyDown(event, position)}
          >
            {text ? (
              <span aria-hidden="true">{text}</span>
            ) : (
              <span aria-hidden="true" className="dot" />
            )}
          </Segment>
        );
      })}
    </Group>
  );
};

export default BipolarInput;
