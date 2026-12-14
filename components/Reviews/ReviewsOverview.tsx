import React from "react";
import styled from "@emotion/styled";
import {
  bipolarMidLabel,
  bipolarPercent,
  describeBipolar,
  EMPTY_HISTOGRAM,
  formatAverage,
  pluralize,
  STAR_VALUES
} from "../../lib/reviews";
import type {
  RatingOverviewSummary,
  ReviewAttributeSummary,
  StarRating
} from "../../types/reviews";
import { Stars } from "./shared/Stars";
import { SrOnly } from "./shared/primitives";
import {
  accentWash,
  bodyFont,
  fg,
  focusRing,
  muted,
  star as starColor,
  strongBorder,
  subtle,
  surface,
  titleFont
} from "./shared/tokens";

interface RatingHistogramProps {
  summary: RatingOverviewSummary;
  activeRating: StarRating | null;
  onSelectRating: (rating: StarRating | null) => void;
}

const Overview = styled.div`
  display: grid;
  gap: 6px;
`;

const BigAverage = styled.div`
  font-family: ${titleFont};
  font-size: 56px;
  line-height: 1;
  color: ${fg};
  font-variant-numeric: tabular-nums;
`;

const Counts = styled.p`
  margin: 0;
  font-family: ${bodyFont};
  font-size: 14px;
  color: ${muted};
  font-variant-numeric: tabular-nums;
`;

const Histogram = styled.div`
  display: grid;
  gap: 4px;
  margin-top: 10px;
`;

const HistogramRow = styled.button`
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr) 40px;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 32px;
  margin: 0;
  padding: 4px 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  font-family: ${bodyFont};
  font-size: 14px;
  text-align: left;
  color: ${fg};
  cursor: pointer;
  transition: background-color 0.2s;
  &:hover {
    background: ${subtle};
  }
  &[aria-pressed="true"] {
    background: ${accentWash};
    box-shadow: inset 0 0 0 1px ${strongBorder};
  }
  .star {
    font-family: ${titleFont};
    color: ${muted};
  }
  .count {
    text-align: right;
    color: ${muted};
    font-variant-numeric: tabular-nums;
  }
  ${(p) => focusRing(p)}
`;

const Track = styled.span`
  display: block;
  height: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: ${subtle};
`;

const Fill = styled.span`
  display: block;
  height: 100%;
  border-radius: 999px;
  background: ${starColor};
`;

/** Big average, stars, counts and the histogram; each row is a filter toggle. */
export const RatingOverview = ({
  summary,
  activeRating,
  onSelectRating
}: RatingHistogramProps) => {
  const histogram = { ...EMPTY_HISTOGRAM, ...summary.histogram };
  const total = summary.ratings_count || 0;

  return (
    <Overview>
      <BigAverage>{formatAverage(summary.average || 0)}</BigAverage>
      <Stars value={summary.average || 0} size="md" />
      <Counts>
        {pluralize(total, "rating")} ·{" "}
        {pluralize(summary.reviews_count || 0, "written review")}
      </Counts>
      <Histogram role="group" aria-label="Filter reviews by star rating">
        {STAR_VALUES.map((star) => {
          const count = histogram[String(star) as keyof typeof histogram] || 0;
          const percent = total ? (count / total) * 100 : 0;
          const pressed = activeRating === star;
          return (
            <HistogramRow
              key={star}
              type="button"
              aria-pressed={pressed}
              aria-label={`Show only ${star}-star reviews (${count})`}
              onClick={() => onSelectRating(pressed ? null : star)}
            >
              <span className="star">{star}★</span>
              <Track>
                <Fill style={{ width: `${percent.toFixed(1)}%` }} />
              </Track>
              <span className="count">{count.toLocaleString("en-US")}</span>
            </HistogramRow>
          );
        })}
      </Histogram>
    </Overview>
  );
};

const Bar = styled.div`
  display: grid;
  gap: 8px;
`;

const BarHead = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  font-size: 14px;
  .label {
    font-family: ${titleFont};
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: ${muted};
  }
  .value {
    font-family: ${bodyFont};
    color: ${muted};
    font-variant-numeric: tabular-nums;
  }
`;

const BipolarTrack = styled.div`
  position: relative;
  height: 8px;
  border-radius: 999px;
  background: ${subtle};
`;

const MidTick = styled.span`
  position: absolute;
  top: -3px;
  bottom: -3px;
  left: 50%;
  width: 1px;
  background: ${strongBorder};
`;

const Knob = styled.span`
  position: absolute;
  top: 50%;
  width: 16px;
  height: 16px;
  transform: translate(-50%, -50%);
  box-sizing: border-box;
  border: 3px solid ${surface};
  border-radius: 50%;
  background: ${starColor};
  box-shadow: 0 0 0 1px ${starColor};
`;

const Ends = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-family: ${bodyFont};
  font-size: 12px;
  color: ${muted};
  span:last-of-type {
    text-align: right;
  }
`;

const AttributeBar = ({ attribute }: { attribute: ReviewAttributeSummary }) => {
  const average = attribute.average || 0;

  if (attribute.kind === "bipolar") {
    const mid = bipolarMidLabel(attribute);
    const description = describeBipolar(attribute, average);
    return (
      <Bar>
        <BarHead>
          <span className="label">{attribute.label}</span>
          <span className="value">{description}</span>
        </BarHead>
        <SrOnly>
          {`${attribute.label}: ${description}, average ${formatAverage(
            average
          )} on a scale from ${attribute.low_label || 1} (1) to ${
            attribute.high_label || 5
          } (5), from ${pluralize(attribute.count, "rating")}.`}
        </SrOnly>
        <BipolarTrack aria-hidden="true">
          <MidTick />
          <Knob style={{ left: `${bipolarPercent(average)}%` }} />
        </BipolarTrack>
        <Ends aria-hidden="true">
          <span>{attribute.low_label}</span>
          {mid && <span>{mid}</span>}
          <span>{attribute.high_label}</span>
        </Ends>
      </Bar>
    );
  }

  return (
    <Bar>
      <BarHead>
        <span className="label">{attribute.label}</span>
        <span className="value">{formatAverage(average)} / 5</span>
      </BarHead>
      <SrOnly>
        {`${attribute.label}: ${formatAverage(
          average
        )} out of 5 from ${pluralize(attribute.count, "rating")}.`}
      </SrOnly>
      <Track aria-hidden="true">
        <Fill style={{ width: `${Math.min(100, (average / 5) * 100)}%` }} />
      </Track>
    </Bar>
  );
};

const Bars = styled.div`
  display: grid;
  align-content: start;
  gap: 20px;
`;

export const AttributeBars = ({
  attributes
}: {
  attributes: ReviewAttributeSummary[];
}) => {
  if (!attributes.length) return null;
  return (
    <Bars>
      {attributes.map((attribute) => (
        <AttributeBar key={attribute.key} attribute={attribute} />
      ))}
    </Bars>
  );
};
