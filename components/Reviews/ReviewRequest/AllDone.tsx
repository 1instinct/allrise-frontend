import React, { useEffect, useRef } from "react";
import styled from "@emotion/styled";
import type {
  OwnReview,
  ReviewRequestItem,
  ReviewRequestPayload
} from "../../../types/reviews";
import {
  BodyText,
  Card,
  Eyebrow,
  PillButton,
  PillLink,
  TextLink,
  TitleHeading
} from "../shared/primitives";
import { accentText, mq, muted, titleFont } from "../shared/tokens";
import { firstName, reviewOf, sessionPoints, SubmittedReviews } from "./flow";
import { OrderItemsList } from "./OrderItemsList";

interface AllDoneProps {
  request: ReviewRequestPayload;
  submitted: SubmittedReviews;
  /** Reviews first written on this page (not edits of older ones). */
  created: OwnReview[];
  /** The latest review sent from this page, for its status message. */
  lastReview: OwnReview | null;
  /** Move focus to the heading (after the shopper finished the last item). */
  focusHeading: boolean;
  onSelect: (item: ReviewRequestItem) => void;
  /** "Review …" / "Edit your review of …": reopens the store step. */
  storeAction?: { label: string; onClick: () => void };
}

const formatPoints = (value: number) => value.toLocaleString("en-US");

const Stack = styled.div<{ $gap: number }>`
  display: grid;
  gap: ${(p) => p.$gap}px;
`;

const DoneCard = styled(Card)`
  display: grid;
  justify-items: center;
  gap: 16px;
  padding: 32px 20px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
`;

const Points = styled.div`
  display: grid;
  gap: 4px;
  .big {
    margin: 0;
    font-family: ${titleFont};
    font-size: 24px;
    color: ${accentText};
    font-variant-numeric: tabular-nums;
  }
  .medium {
    margin: 0;
    font-family: ${titleFont};
    font-size: 18px;
    color: ${accentText};
    font-variant-numeric: tabular-nums;
  }
  .when {
    display: block;
    font-family: Roboto, Helvetica, Arial, sans-serif;
    font-size: 12px;
    text-transform: none;
    color: ${muted};
  }
`;

const Buttons = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  ${mq.sm} {
    flex-direction: row;
    justify-content: center;
    width: auto;
  }
`;

/**
 * The last screen: thanks, the points line and every item with Edit /
 * Review, plus links to keep shopping and to each product page. Points copy
 * never depends on the rating, and guests are pointed to an account rather
 * than shown a total they can't collect.
 */
export const AllDone = ({
  request,
  submitted,
  created,
  lastReview,
  focusHeading,
  onSelect,
  storeAction
}: AllDoneProps) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focusHeading) headingRef.current?.focus();
  }, [focusHeading]);

  const name = firstName(lastReview?.display_name || request.display_name);
  const wroteSomething = !!lastReview || created.length > 0;
  const heading = wroteSomething
    ? `Thanks${name ? `, ${name}` : ""}`
    : request.items.every((item) => !!item.existing_review)
    ? "You've reviewed this order"
    : "All done";

  const points = sessionPoints(created);
  const { per_review: perReview, photo_bonus: photoBonus } = request.points;

  let pointsBlock: React.ReactNode = null;
  if (!request.has_account) {
    pointsBlock = (
      <BodyText>
        <TextLink href="/signup">
          Create an account with this email to collect points next time
        </TextLink>
      </BodyText>
    );
  } else if (points.pending > 0 || points.awarded > 0) {
    pointsBlock = (
      <Points>
        {points.pending > 0 && (
          <p className="big">
            +{formatPoints(points.pending)} points
            <span className="when">
              once {created.length > 1 ? "your reviews are" : "it's"} live
            </span>
          </p>
        )}
        {points.awarded > 0 && (
          <p className="medium">+{formatPoints(points.awarded)} points added</p>
        )}
        <BodyText $muted $size={12}>
          Points are the same whatever you rate.
        </BodyText>
      </Points>
    );
  } else if (
    perReview > 0 &&
    request.items.some((item) => !reviewOf(item, submitted))
  ) {
    // Only as a nudge while something is still unreviewed (e.g. skipped).
    pointsBlock = (
      <BodyText $muted $size={12} style={{ maxWidth: 320 }}>
        Each review earns {formatPoints(perReview)} points once it&apos;s live
        {photoBonus > 0 && `, plus ${formatPoints(photoBonus)} with a photo`}.
        The same for every rating.
      </BodyText>
    );
  }

  return (
    <Stack $gap={32}>
      <DoneCard as="section" aria-labelledby="review-request-done">
        <TitleHeading
          id="review-request-done"
          ref={headingRef}
          tabIndex={-1}
          $size={20}
        >
          {heading}
        </TitleHeading>
        {lastReview?.status_message && (
          <BodyText $size={16} style={{ maxWidth: 320 }}>
            {lastReview.status_message}
          </BodyText>
        )}
        {pointsBlock}
        <Buttons>
          <PillLink href="/browse">Keep shopping</PillLink>
          {storeAction && (
            <PillButton $variant="outline" onClick={storeAction.onClick}>
              {storeAction.label}
            </PillButton>
          )}
        </Buttons>
      </DoneCard>

      <Stack as="section" $gap={12} aria-labelledby="review-request-items">
        <Eyebrow as="h2" id="review-request-items">
          Your items
        </Eyebrow>
        <OrderItemsList
          items={request.items}
          submitted={submitted}
          onSelect={onSelect}
          linkProducts
        />
      </Stack>
    </Stack>
  );
};

export default AllDone;
