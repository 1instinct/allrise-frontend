import React from "react";
import type { OwnStoreReview } from "../../../types/reviews";
import { Sheet } from "../shared/Sheet";
import {
  StoreReviewComposer,
  StoreReviewComposerForm
} from "./StoreReviewComposer";

interface StoreReviewComposerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: StoreReviewComposerForm | null | undefined;
  onSubmitted?: (review: OwnStoreReview) => void;
}

/**
 * The store composer in the shared MUI Drawer sheet, like
 * `ReviewComposerSheet`: from the right from 768px up, a bottom sheet on
 * phones.
 */
export const StoreReviewComposerSheet = ({
  open,
  onOpenChange,
  form,
  onSubmitted
}: StoreReviewComposerSheetProps) => (
  <Sheet
    open={open && !!form}
    onOpenChange={onOpenChange}
    description="Rate your experience shopping with us, and add details if you like."
  >
    {({ titleId }) =>
      form && open ? (
        <StoreReviewComposer
          form={form}
          mode="sheet"
          onClose={() => onOpenChange(false)}
          onSubmitted={onSubmitted}
          titleId={titleId}
        />
      ) : null
    }
  </Sheet>
);

export default StoreReviewComposerSheet;
