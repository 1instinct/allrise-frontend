import React from "react";
import styled from "@emotion/styled";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import { accentText, bodyFont, focusRing, muted, star } from "./tokens";

const MAX_RATING = 5;

export const DEFAULT_RATING_LABELS = [
  "Hated it",
  "Didn't like it",
  "It's OK",
  "Liked it",
  "Loved it"
] as const;

const SIZES = {
  sm: { button: 44, icon: 22, label: 13 },
  md: { button: 44, icon: 30, label: 13 },
  lg: { button: 48, icon: 38, label: 15 }
};

export interface RatingInputProps {
  /** Selected rating, 1–5. `0` (or `null`/`undefined`) means nothing is selected yet. */
  value?: number | null;
  onChange?: (value: number) => void;
  /** Word label for each star, index 0 = 1 star. Defaults to "Hated it" … "Loved it". */
  labels?: readonly string[];
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  required?: boolean;
  /** Center the stars and the word label (composer step 1). */
  center?: boolean;
  /** Style the word label as an accent eyebrow (composer step 1). */
  accentLabel?: boolean;
  id?: string;
  className?: string;
  /** Accessible name for the group. Use this or `aria-labelledby`. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

const Wrapper = styled.div<{ $center?: boolean }>`
  display: inline-flex;
  flex-direction: column;
  align-items: ${(p) => (p.$center ? "center" : "flex-start")};
`;

const Group = styled.div`
  display: inline-flex;
  align-items: center;
`;

const StarButton = styled.button<{ $px: number; $icon: number }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${(p) => p.$px}px;
  height: ${(p) => p.$px}px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
  transition: transform 0.15s;
  svg {
    width: ${(p) => p.$icon}px;
    height: ${(p) => p.$icon}px;
  }
  &:hover:not(:disabled) {
    transform: scale(1.1);
  }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &:hover:not(:disabled) {
      transform: none;
    }
  }
  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
  ${(p) => focusRing(p)}
`;

const Filled = styled(StarIcon)`
  color: ${star};
`;
const Empty = styled(StarBorderIcon)`
  color: ${(p) => (p.theme.isDarkMode ? "#8a8a8a" : "#8a8a8a")};
`;

const WordLabel = styled.span<{ $size: number; $accent?: boolean }>`
  min-height: 1.4em;
  padding: 0 4px;
  font-family: ${(p) =>
    p.$accent ? p.theme.typography.titleSM.fontFamily : bodyFont};
  font-size: ${(p) => (p.$accent ? 12 : p.$size)}px;
  line-height: 1.4;
  color: ${(p) => (p.$accent ? accentText(p) : muted(p))};
  ${(p) =>
    p.$accent
      ? "margin-top: 4px; text-transform: uppercase; letter-spacing: 0.14em;"
      : ""}
`;

/**
 * Accessible star rating input: a `radiogroup` of five `radio` buttons with
 * roving tabindex, arrow/Home/End keys, 44px hit targets and a visible word
 * label for the selected (or hovered) star. For display-only stars use
 * `Stars`.
 */
export const RatingInput = React.forwardRef<HTMLDivElement, RatingInputProps>(
  (
    {
      value,
      onChange,
      labels = DEFAULT_RATING_LABELS,
      size = "md",
      disabled = false,
      required = false,
      center = false,
      accentLabel = false,
      id,
      className,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy
    },
    ref
  ) => {
    const selected =
      value && value >= 1 ? Math.min(Math.round(value), MAX_RATING) : 0;
    const [hoverValue, setHoverValue] = React.useState<number | null>(null);
    const buttonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
    const displayValue = hoverValue ?? selected;
    const tabbableIndex = selected > 0 ? selected - 1 : 0;
    const sizes = SIZES[size];
    const visibleLabel = displayValue > 0 ? labels[displayValue - 1] : "";

    const select = (next: number) => {
      if (disabled) return;
      const clamped = Math.max(1, Math.min(MAX_RATING, next));
      buttonRefs.current[clamped - 1]?.focus();
      if (clamped !== selected) onChange?.(clamped);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
      let next: number | null = null;
      switch (event.key) {
        case "ArrowRight":
        case "ArrowUp":
          next = selected + 1;
          break;
        case "ArrowLeft":
        case "ArrowDown":
          next = selected - 1;
          break;
        case "Home":
          next = 1;
          break;
        case "End":
          next = MAX_RATING;
          break;
        default:
          return;
      }
      event.preventDefault();
      // Keep the PDP's window-level arrow-key product navigation out of it.
      event.stopPropagation();
      setHoverValue(null);
      select(next);
    };

    return (
      <Wrapper $center={center} className={className}>
        <Group
          ref={ref}
          id={id}
          role="radiogroup"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-required={required || undefined}
          aria-disabled={disabled || undefined}
          onPointerLeave={() => setHoverValue(null)}
        >
          {Array.from({ length: MAX_RATING }, (_, i) => {
            const starValue = i + 1;
            const checked = selected === starValue;
            const filled = displayValue >= starValue;
            const label = labels[i];
            return (
              <StarButton
                key={starValue}
                ref={(el) => {
                  buttonRefs.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={checked}
                aria-label={`${starValue} ${
                  starValue === 1 ? "star" : "stars"
                }${label ? `, ${label}` : ""}`}
                tabIndex={i === tabbableIndex ? 0 : -1}
                disabled={disabled}
                $px={sizes.button}
                $icon={sizes.icon}
                onClick={() => select(starValue)}
                onKeyDown={handleKeyDown}
                onPointerEnter={(event) => {
                  if (!disabled && event.pointerType === "mouse") {
                    setHoverValue(starValue);
                  }
                }}
              >
                {filled ? (
                  <Filled aria-hidden="true" />
                ) : (
                  <Empty aria-hidden="true" />
                )}
              </StarButton>
            );
          })}
        </Group>
        <WordLabel aria-hidden="true" $size={sizes.label} $accent={accentLabel}>
          {visibleLabel || " "}
        </WordLabel>
      </Wrapper>
    );
  }
);
RatingInput.displayName = "RatingInput";

export default RatingInput;
