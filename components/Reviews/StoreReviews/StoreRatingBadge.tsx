import React, { useRef } from "react";
import Link from "next/link";
import styled from "@emotion/styled";
import StarIcon from "@mui/icons-material/Star";
import {
  formatAverage,
  pluralize,
  REVIEWS_ENABLED
} from "../../../lib/reviews";
import { useStoreReviewSummary } from "../../../hooks/useStoreReviews";
import { useNearViewport } from "../shared/useNearViewport";
import { accentText, fg, focusRing, star, titleFont } from "../shared/tokens";

interface StoreRatingBadgeProps {
  className?: string;
}

const Wrapper = styled.div`
  display: flex;
  justify-content: center;
  min-height: 1px;
`;

const BadgeLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 12px;
  font-family: ${titleFont};
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  text-decoration: none;
  color: ${(p) => (p.theme.isDarkMode ? "#b3b3b3" : "#5c5c5c")};
  transition: color 0.2s;
  font-variant-numeric: tabular-nums;
  svg {
    width: 14px;
    height: 14px;
    color: ${star};
  }
  .avg {
    color: ${fg};
  }
  &:hover {
    color: ${accentText};
  }
  ${(p) => focusRing(p)}
`;

/**
 * `★ 4.8 · 1,203 reviews` linking to `/reviews`, for the footer. Fetches the
 * store summary only when the footer comes near the viewport (the page on
 * `/reviews` already has it cached). Renders nothing while reviews are off,
 * on errors (including 503 `not_enabled`) and at 0 ratings.
 */
export const StoreRatingBadge = (props: StoreRatingBadgeProps) => {
  if (!REVIEWS_ENABLED) return null;
  return <StoreRatingBadgeInner {...props} />;
};

const StoreRatingBadgeInner = ({ className }: StoreRatingBadgeProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearViewport(ref);
  const { data } = useStoreReviewSummary({ enabled: near });
  const count = data?.ratings_count || 0;
  const average = data?.average || 0;
  const show = count > 0 && average > 0;

  return (
    // The wrapper stays (empty, no spacing) while hidden so the observer can see it.
    <Wrapper ref={ref} className={show ? className : undefined}>
      {show && (
        <BadgeLink
          href="/reviews"
          data-store-rating-badge
          aria-label={`Rated ${formatAverage(
            average
          )} out of 5 from ${pluralize(
            count,
            "review"
          )}. Read customer reviews`}
        >
          <StarIcon aria-hidden="true" />
          <span className="avg">{formatAverage(average)}</span>
          <span aria-hidden="true">·</span>
          <span>{pluralize(count, "review")}</span>
        </BadgeLink>
      )}
    </Wrapper>
  );
};

export default StoreRatingBadge;
