import React from "react";
import styled from "@emotion/styled";
import {
  formatAverage,
  getProductRating,
  pluralize,
  REVIEWS_ENABLED
} from "../../lib/reviews";
import type { ProductRatingAttributes } from "../../types/reviews";
import { WriteReviewButton } from "./WriteReviewButton";
import { Stars } from "./shared/Stars";
import { bodyFont, fg, focusRing, muted, titleFont } from "./shared/tokens";

export const REVIEWS_SECTION_ID = "reviews";

/** Smooth-scrolls to the reviews section and moves focus to its heading. */
export const scrollToReviews = (event?: React.MouseEvent) => {
  if (typeof document === "undefined") return;
  const target = document.getElementById(REVIEWS_SECTION_ID);
  if (!target) return;
  event?.preventDefault();
  const reduceMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start"
  });
  const heading = target.querySelector<HTMLElement>("[data-reviews-heading]");
  heading?.focus({ preventScroll: true });
  if (window.history?.replaceState) {
    window.history.replaceState(
      window.history.state,
      "",
      `#${REVIEWS_SECTION_ID}`
    );
  }
};

interface RatingSummaryProps {
  /** `data.attributes` of the storefront v2 product. */
  attributes?: ProductRatingAttributes | Record<string, unknown>;
  /** Wholesale mode reads the all-channel `all_*` pair. */
  wholesale?: boolean;
  /**
   * Product slug (or id). When set, eligible signed-in customers also get a
   * "Write a review" / "Edit your review" button here.
   */
  productId?: string | number;
  productName?: string;
  align?: "start" | "center";
  className?: string;
}

const StarsLink = styled.a`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  border-radius: 2px;
  font-family: ${bodyFont};
  font-size: 14px;
  color: ${muted};
  text-decoration: none;
  .avg {
    font-family: ${titleFont};
    color: ${fg};
    font-variant-numeric: tabular-nums;
  }
  .count {
    font-variant-numeric: tabular-nums;
    text-underline-offset: 4px;
  }
  &:hover .count {
    text-decoration: underline;
  }
  ${(p) => focusRing(p)}
`;

const Row = styled.div<{ $center?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  margin-top: 8px;
  ${(p) => (p.$center ? "justify-content: center;" : "")}
  &:empty {
    display: none;
  }
`;

/**
 * "★★★★½ 4.6 · 128 reviews" under the PDP title. Reads the rating that rides
 * on the product payload, so it costs no extra request. The stars are hidden
 * at 0 ratings; the write button (signed-in, eligible) still shows. Renders
 * nothing while reviews are switched off.
 */
export const RatingSummary = ({
  attributes,
  wholesale,
  productId,
  productName,
  align = "start",
  className
}: RatingSummaryProps) => {
  if (!REVIEWS_ENABLED) return null;
  const rating = getProductRating(attributes, wholesale);
  if (!rating && !productId) return null;

  const stars = rating ? (
    <StarsLink
      href={`#${REVIEWS_SECTION_ID}`}
      onClick={scrollToReviews}
      aria-label={`Rated ${formatAverage(rating.average)} out of 5, ${pluralize(
        rating.count,
        "review"
      )}. Go to reviews`}
    >
      <Stars value={rating.average} size="sm" />
      <span className="avg">{formatAverage(rating.average)}</span>
      <span aria-hidden="true">·</span>
      <span className="count">{pluralize(rating.count, "review")}</span>
    </StarsLink>
  ) : null;

  return (
    <Row $center={align === "center"} className={className}>
      {stars}
      {productId ? (
        <WriteReviewButton
          productId={productId}
          productName={productName}
          size="sm"
        />
      ) : null}
    </Row>
  );
};

export default RatingSummary;
