import React from "react";
import Link from "next/link";
import styled from "@emotion/styled";
import CheckIcon from "@mui/icons-material/Check";
import type { ReviewRequestItem } from "../../../types/reviews";
import { Stars } from "../shared/Stars";
import { PillButton } from "../shared/primitives";
import {
  accentText,
  accentWash,
  bodyFont,
  border,
  fg,
  focusRing,
  muted,
  subtle
} from "../shared/tokens";
import { reviewOf, SubmittedReviews } from "./flow";

interface OrderItemsListProps {
  items: ReviewRequestItem[];
  submitted: SubmittedReviews;
  /** The item open in the composer, marked "Reviewing now". */
  currentId?: number | null;
  onSelect: (item: ReviewRequestItem) => void;
  /** Link item names to their product pages (the "All done" screen). */
  linkProducts?: boolean;
  className?: string;
}

const List = styled.ul`
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Item = styled.li<{ $current?: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 12px;
  border: 1px solid ${(p) => (p.$current ? accentText(p) : border(p))};
  border-radius: 12px;
  background: ${(p) => (p.$current ? accentWash(p) : "transparent")};
  font-family: ${bodyFont};
`;

const Thumb = styled.img`
  flex-shrink: 0;
  width: 40px;
  height: 48px;
  border-radius: 6px;
  background: ${subtle};
  object-fit: cover;
`;

const ThumbPlaceholder = styled.span`
  flex-shrink: 0;
  width: 40px;
  height: 48px;
  border-radius: 6px;
  background: radial-gradient(
    circle at 50% 100%,
    ${(p) => p.theme.colors.brand.primary},
    ${(p) => p.theme.colors.brand.secondary}
  );
`;

const Text = styled.div`
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
  .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 14px;
    font-weight: 700;
    color: ${fg};
    text-decoration: none;
    text-underline-offset: 4px;
  }
  a.name:hover {
    text-decoration: underline;
  }
  a.name {
    ${(p) => focusRing(p)}
  }
  .now {
    font-size: 12px;
    color: ${accentText};
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 8px;
    font-size: 12px;
    color: ${muted};
  }
  .reviewed {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: ${fg};
    svg {
      width: 14px;
      height: 14px;
    }
  }
  .variant {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;
    color: ${muted};
  }
`;

/**
 * Compact list of the order's items: "Reviewed ✓" with Edit for items that
 * have a review, Review for the rest (including skipped ones).
 */
export const OrderItemsList = ({
  items,
  submitted,
  currentId,
  onSelect,
  linkProducts = false,
  className
}: OrderItemsListProps) => (
  <List className={className}>
    {items.map((item) => {
      const review = reviewOf(item, submitted);
      const current = item.line_item_id === currentId;
      return (
        <Item
          key={item.line_item_id}
          aria-current={current ? "step" : undefined}
          $current={current}
        >
          {item.image_url ? (
            <Thumb src={item.image_url} alt="" />
          ) : (
            <ThumbPlaceholder aria-hidden="true" />
          )}
          <Text>
            {linkProducts && item.slug ? (
              <Link href={`/${item.slug}`} className="name">
                {item.name}
              </Link>
            ) : (
              <span className="name">{item.name}</span>
            )}
            {current ? (
              <span className="now">Reviewing now</span>
            ) : review ? (
              <span className="meta">
                <span className="reviewed">
                  Reviewed
                  <CheckIcon aria-hidden="true" />
                </span>
                <Stars
                  value={review.rating}
                  size="xs"
                  label={`You rated it ${review.rating} out of 5`}
                />
              </span>
            ) : (
              item.variant_label && (
                <span className="variant">{item.variant_label}</span>
              )
            )}
          </Text>
          {!current && (
            <PillButton
              $variant="outline"
              $size="sm"
              style={{ flexShrink: 0 }}
              aria-label={`${review ? "Edit your review of" : "Review"} ${
                item.name
              }`}
              onClick={() => onSelect(item)}
            >
              {review ? "Edit" : "Review"}
            </PillButton>
          )}
        </Item>
      );
    })}
  </List>
);

export default OrderItemsList;
