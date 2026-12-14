import React from "react";
import styled from "@emotion/styled";
import type { ReviewPointSettings } from "../../../types/reviews";
import { RatingInput } from "../shared/RatingInput";
import { BodyText, ErrorText } from "../shared/primitives";

interface StepRatingProps {
  headingId: string;
  rating: number;
  onRating: (value: number) => void;
  error?: string;
  points?: ReviewPointSettings | null;
}

const Column = styled.div`
  display: grid;
  justify-items: center;
  gap: 16px;
  text-align: center;
  p {
    max-width: 320px;
  }
`;

/** Step 1: five large stars with word labels. A rating alone is a review. */
export const StepRating = ({
  headingId,
  rating,
  onRating,
  error,
  points
}: StepRatingProps) => {
  const errorId = `${headingId}-error`;
  return (
    <Column>
      <RatingInput
        value={rating}
        onChange={onRating}
        size="lg"
        required
        center
        accentLabel
        aria-labelledby={headingId}
        aria-describedby={error ? errorId : undefined}
      />
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
      <BodyText $muted>
        You can stop after the stars. A rating alone counts.
      </BodyText>
      {points && points.per_review > 0 && (
        <BodyText $muted $size={12}>
          A review earns {points.per_review} points once it&apos;s live
          {points.photo_bonus > 0 &&
            `, plus ${points.photo_bonus} with a photo`}
          . The same for every rating.
        </BodyText>
      )}
    </Column>
  );
};

export default StepRating;
