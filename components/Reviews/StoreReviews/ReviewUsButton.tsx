import React, { useState } from "react";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { REVIEWS_ENABLED } from "../../../lib/reviews";
import { useReviewUserId } from "../../../hooks/useReviews";
import { useStoreReviewForm } from "../../../hooks/useStoreReviews";
import { PillButton } from "../shared/primitives";
import { StoreReviewComposerSheet } from "./StoreReviewComposerSheet";

interface ReviewUsButtonProps {
  className?: string;
}

/**
 * "Review us" / "Edit your review" on `/reviews`. Only signed-in customers
 * with a shipped order (or an existing store review) see it.
 */
export const ReviewUsButton = ({ className }: ReviewUsButtonProps) => {
  const userId = useReviewUserId();
  const [open, setOpen] = useState(false);
  const formQuery = useStoreReviewForm({ enabled: !!userId });
  const form = formQuery.data;

  if (!REVIEWS_ENABLED || !userId || !form) return null;
  const existing = form.existing_review;
  if (!form.eligible && !existing) return null;

  return (
    <>
      <PillButton
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={className}
      >
        <EditOutlinedIcon aria-hidden="true" />
        {existing ? "Edit your review" : "Review us"}
      </PillButton>
      <StoreReviewComposerSheet
        open={open}
        onOpenChange={setOpen}
        form={form}
      />
    </>
  );
};

export default ReviewUsButton;
