import React from "react";
import styled from "@emotion/styled";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import {
  describeBipolar,
  formatReviewDate,
  pluralize,
  reviewAnchorId,
  STORE_NAME
} from "../../lib/reviews";
import type {
  Review,
  ReviewAttributeSummary,
  ReviewPhoto
} from "../../types/reviews";
import { ReviewActions } from "./ReviewActions";
import { Stars } from "./shared/Stars";
import { Badge } from "./shared/primitives";
import {
  accentText,
  bodyFont,
  border,
  fg,
  focusRing,
  mq,
  muted,
  subtle,
  success,
  titleFont
} from "./shared/tokens";

interface ReviewCardProps {
  review: Review;
  /** Attribute definitions from the summary, for labels like "Fit". */
  attributes: ReviewAttributeSummary[];
  productName?: string;
  onOpenPhoto: (photos: ReviewPhoto[], index: number) => void;
  /** The signed-in viewer wrote this one: no vote or report buttons. */
  isOwn?: boolean;
}

/** "Fit: Runs small", "Quality: 4/5", in the summary's attribute order. */
const attributeLines = (
  review: Review,
  attributes: ReviewAttributeSummary[]
) => {
  const ratings = review.attribute_ratings || {};
  return attributes
    .filter((attribute) => typeof ratings[attribute.key] === "number")
    .map((attribute) => {
      const value = ratings[attribute.key];
      const text =
        attribute.kind === "bipolar"
          ? describeBipolar(attribute, value)
          : `${value}/5`;
      return text ? { key: attribute.key, label: attribute.label, text } : null;
    })
    .filter(Boolean) as Array<{ key: string; label: string; text: string }>;
};

const Card = styled.article`
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 24px 0;
  border-top: 1px solid ${border};
  font-family: ${bodyFont};
  /* A #review-<id> link scrolls here below the sticky header. */
  scroll-margin-top: 96px;
  ${(p) => focusRing(p)}
  ${mq.sm} {
    grid-template-columns: minmax(0, 180px) minmax(0, 1fr);
    gap: 24px;
  }
`;

const Author = styled.div`
  display: grid;
  align-content: start;
  gap: 6px;
  font-size: 14px;
  .name {
    font-weight: 700;
    color: ${fg};
    overflow-wrap: anywhere;
  }
  .verified {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    width: max-content;
    font-size: 12px;
    color: ${success};
    svg {
      width: 14px;
      height: 14px;
    }
  }
  .variant {
    color: ${muted};
  }
`;

const Main = styled.div`
  display: grid;
  gap: 10px;
  min-width: 0;
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  time {
    font-size: 12px;
    color: ${muted};
  }
`;

const Title = styled.h3`
  margin: 0;
  font-family: ${bodyFont};
  font-size: 16px;
  font-weight: 700;
  color: ${fg};
  overflow-wrap: anywhere;
`;

const Body = styled.p<{ $empty?: boolean }>`
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-line;
  overflow-wrap: anywhere;
  color: ${(p) => (p.$empty ? muted(p) : fg(p))};
`;

const AttrList = styled.dl`
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin: 0;
  font-size: 12px;
  color: ${muted};
  div {
    display: flex;
    align-items: baseline;
    gap: 6px;
  }
  dt {
    font-family: ${titleFont};
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }
  dd {
    margin: 0;
  }
`;

const PhotoList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const PhotoButton = styled.button`
  display: block;
  width: 64px;
  height: 64px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 6px;
  background: ${subtle};
  cursor: pointer;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  ${(p) => focusRing(p)}
`;

const Note = styled.p`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 12px;
  color: ${muted};
  svg {
    width: 14px;
    height: 14px;
  }
`;

const Reply = styled.div`
  display: grid;
  gap: 4px;
  padding: 8px 0 8px 14px;
  border-left: 2px solid ${accentText};
  font-size: 14px;
  .from {
    font-family: ${titleFont};
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: ${accentText};
  }
  p {
    margin: 0;
    white-space: pre-line;
    overflow-wrap: anywhere;
    color: ${fg};
  }
`;

export const ReviewCard = ({
  review,
  attributes,
  productName,
  onOpenPhoto,
  isOwn = false
}: ReviewCardProps) => {
  const date = formatReviewDate(review.published_at);
  const lines = attributeLines(review, attributes);
  const photos = review.photos || [];
  const hasBody = !!review.body && review.body.trim().length > 0;

  return (
    <Card id={reviewAnchorId(review.id)} tabIndex={-1}>
      <Author>
        <span className="name">{review.display_name}</span>
        {review.verified_purchase && (
          <span className="verified">
            <VerifiedOutlinedIcon aria-hidden="true" />
            Verified buyer
          </span>
        )}
        {review.channel === "wholesale" && (
          <Badge $tone="info">Wholesale buyer</Badge>
        )}
        {review.variant_label && (
          <span className="variant">Purchased: {review.variant_label}</span>
        )}
      </Author>

      <Main>
        <TopRow>
          <Stars value={review.rating} size="sm" />
          {date && (
            <time dateTime={review.published_at || undefined}>
              {date}
              {review.edited && <span> · Edited</span>}
            </time>
          )}
        </TopRow>

        {review.title && <Title>{review.title}</Title>}

        {hasBody ? (
          <Body>{review.body}</Body>
        ) : (
          <Body $empty>Rated without a written review.</Body>
        )}

        {lines.length > 0 && (
          <AttrList>
            {lines.map((line) => (
              <div key={line.key}>
                <dt>{line.label}</dt>
                <dd>{line.text}</dd>
              </div>
            ))}
          </AttrList>
        )}

        {photos.length > 0 && (
          <PhotoList>
            {photos.map((photo, index) => {
              const alt =
                photo.alt ||
                (productName
                  ? `Customer photo of ${productName}`
                  : "Customer photo");
              return (
                <li key={photo.id}>
                  <PhotoButton
                    type="button"
                    onClick={() => onOpenPhoto(photos, index)}
                    aria-label={`${alt} (opens a larger view)`}
                  >
                    <img
                      src={photo.thumb_url || photo.card_url}
                      alt={alt}
                      loading="lazy"
                    />
                  </PhotoButton>
                </li>
              );
            })}
          </PhotoList>
        )}

        {review.incentivized && (
          <Note style={{ fontStyle: "italic" }}>
            Earned points for this review
          </Note>
        )}

        {review.reply?.body && (
          <Reply>
            <span className="from">Response from {STORE_NAME}</span>
            <p>{review.reply.body}</p>
          </Reply>
        )}

        {isOwn ? (
          <Note>
            <ThumbUpOutlinedIcon aria-hidden="true" />
            Your review
            {review.helpful_count > 0 &&
              ` · ${pluralize(
                review.helpful_count,
                "person",
                "people"
              )} found it helpful`}
          </Note>
        ) : (
          <ReviewActions review={review} />
        )}
      </Main>
    </Card>
  );
};

export default ReviewCard;
