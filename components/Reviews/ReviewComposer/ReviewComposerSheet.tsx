import React from "react";
import type { OwnReview, StarRating } from "../../../types/reviews";
import { Sheet } from "../shared/Sheet";
import { ReviewComposer } from "./ReviewComposer";
import type { ReviewTarget } from "./types";

export { useIsDesktop } from "../shared/Sheet";

interface ReviewComposerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  target: ReviewTarget | null;
  initialRating?: StarRating;
  onSubmitted?: (review: OwnReview) => void;
}

/**
 * The composer in an MUI Drawer: from the right from 768px up, a bottom
 * sheet on phones. Focus goes to the step heading (not the close button).
 */
export const ReviewComposerSheet = ({
  open,
  onOpenChange,
  target,
  initialRating,
  onSubmitted
}: ReviewComposerSheetProps) => (
  <Sheet
    open={open && !!target}
    onOpenChange={onOpenChange}
    description="Rate the product, add details and photos if you like."
  >
    {({ titleId }) =>
      target ? (
        <ReviewComposer
          target={target}
          mode="sheet"
          initialRating={initialRating}
          onClose={() => onOpenChange(false)}
          onSubmitted={onSubmitted}
          titleId={titleId}
        />
      ) : null
    }
  </Sheet>
);

export default ReviewComposerSheet;
