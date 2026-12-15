import React from "react";
import styled from "@emotion/styled";
import { reviewPointsLine } from "../../../lib/reviews";
import type { OwnReview } from "../../../types/reviews";
import { Stars } from "../shared/Stars";
import { BodyText, Eyebrow } from "../shared/primitives";
import { accentText, border, titleFont } from "../shared/tokens";
import { ProductThumb } from "./ProductThumb";
import type { ComposerNextItem } from "./types";

interface StepDoneProps {
  review: OwnReview;
  isNew: boolean;
  next: ComposerNextItem | null;
  remaining: number;
  /** Replaces "N to review", e.g. "Item 2 of 3". */
  nextLabel?: string;
}

const Column = styled.div`
  display: grid;
  justify-items: center;
  gap: 16px;
  text-align: center;
`;

const Points = styled.div`
  display: grid;
  gap: 4px;
  .value {
    margin: 0;
    font-family: ${titleFont};
    font-size: 24px;
    color: ${accentText};
    font-variant-numeric: tabular-nums;
  }
`;

const NextUp = styled.div`
  display: grid;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
  margin-top: 8px;
  padding: 12px;
  border: 1px solid ${border};
  border-radius: 12px;
  text-align: left;
`;

/**
 * Step 4: the API's status message, the stars and the points line. The copy
 * is the same for every rating (FTC: rewards never depend on sentiment).
 */
export const StepDone = ({
  review,
  isNew,
  next,
  remaining,
  nextLabel
}: StepDoneProps) => {
  const points = reviewPointsLine(review.points, { isNew });
  return (
    <Column>
      <Stars value={review.rating} size="lg" />
      <BodyText $size={16} style={{ maxWidth: 320 }}>
        {review.status_message}
      </BodyText>
      {points && (
        <Points>
          <p className="value">{points}</p>
          <BodyText $muted $size={12}>
            Points are the same whatever you rate.
          </BodyText>
        </Points>
      )}
      {next && (
        <NextUp>
          <Eyebrow as="span">
            Next up
            {nextLabel
              ? ` · ${nextLabel}`
              : remaining > 1
              ? ` · ${remaining} to review`
              : ""}
          </Eyebrow>
          <ProductThumb
            name={next.name}
            imageUrl={next.image_url}
            detail={next.variant_label}
          />
        </NextUp>
      )}
    </Column>
  );
};

export default StepDone;
