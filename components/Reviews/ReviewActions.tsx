import React, { useId, useState } from "react";
import { useRouter } from "next/router";
import styled from "@emotion/styled";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import { toast } from "../shared/Toaster";
import { reviewErrorMessage } from "../../lib/reviews";
import {
  useReviewUserId,
  useReviewVotes,
  useVoteReview
} from "../../hooks/useReviews";
import type { Review } from "../../types/reviews";
import { ReportReviewDialog } from "./ReportReviewDialog";
import {
  accentText,
  accentWash,
  bodyFont,
  border,
  fg,
  focusRing,
  muted,
  strongBorder
} from "./shared/tokens";

interface ReviewActionsProps {
  review: Review;
  /** The viewer's own review: no voting or reporting. */
  isOwn?: boolean;
}

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 6px;
  padding-top: 4px;
`;

const Group = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  .label {
    padding-right: 2px;
    font-family: ${bodyFont};
    font-size: 12px;
    color: ${muted};
  }
`;

/** Pill with a 44px hit area (the pill itself stays compact). */
const ActionButton = styled.button<{ $plain?: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 32px;
  margin: 0;
  padding: 0 12px;
  border: 1px solid ${(p) => (p.$plain ? "transparent" : border(p))};
  border-radius: 999px;
  background: transparent;
  font-family: ${bodyFont};
  font-size: 12px;
  color: ${muted};
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background-color 0.2s;
  &::before {
    content: "";
    position: absolute;
    top: -6px;
    bottom: -6px;
    left: 0;
    right: 0;
  }
  &:hover:not(:disabled) {
    border-color: ${(p) => (p.$plain ? "transparent" : strongBorder(p))};
    color: ${fg};
  }
  &[aria-pressed="true"] {
    border-color: ${accentText};
    background: ${accentWash};
    color: ${accentText};
  }
  &:disabled {
    cursor: default;
    opacity: 0.7;
  }
  svg {
    width: 14px;
    height: 14px;
  }
  ${(p) => focusRing(p)}
`;

/**
 * "Helpful? Yes · N / No" (optimistic, one vote per visitor) and "Report".
 * Anonymous votes are allowed; reporting needs an account, so signed-out
 * shoppers go to login first (like the favorite button).
 */
export const ReviewActions = ({
  review,
  isOwn = false
}: ReviewActionsProps) => {
  const labelId = useId();
  const router = useRouter();
  const userId = useReviewUserId();
  const votes = useReviewVotes();
  const vote = useVoteReview();
  const [reportOpen, setReportOpen] = useState(false);
  const [reported, setReported] = useState(false);

  if (isOwn) return null;

  const myVote = votes.data?.[String(review.id)];

  const castVote = (helpful: boolean) => {
    if (myVote === helpful || vote.isLoading) return;
    vote.mutate(
      { reviewId: review.id, helpful },
      {
        onError: (error) => {
          toast({
            variant: "destructive",
            title: "Your vote didn't go through",
            description: reviewErrorMessage(error, "vote")
          });
        }
      }
    );
  };

  const openReport = () => {
    if (!userId) {
      router.push(`/login?redirect=${encodeURIComponent(router.asPath)}`);
      return;
    }
    setReportOpen(true);
  };

  return (
    <Row>
      <Group role="group" aria-labelledby={labelId}>
        <span id={labelId} className="label">
          Helpful?
        </span>
        <ActionButton
          type="button"
          aria-pressed={myVote === true}
          onClick={() => castVote(true)}
        >
          Yes · {review.helpful_count}
        </ActionButton>
        <ActionButton
          type="button"
          aria-pressed={myVote === false}
          onClick={() => castVote(false)}
        >
          No
        </ActionButton>
      </Group>
      <ActionButton
        type="button"
        $plain
        onClick={openReport}
        disabled={reported}
        aria-haspopup={userId ? "dialog" : undefined}
      >
        <FlagOutlinedIcon aria-hidden="true" />
        {reported ? "Reported" : "Report"}
      </ActionButton>
      {userId && (
        <ReportReviewDialog
          reviewId={review.id}
          open={reportOpen}
          onOpenChange={setReportOpen}
          onReported={() => {
            setReported(true);
            toast({
              title: "Thanks for letting us know",
              description: "Our team will take a look at this review."
            });
          }}
        />
      )}
    </Row>
  );
};

export default ReviewActions;
