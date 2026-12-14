import React from "react";
import styled from "@emotion/styled";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import { pluralize } from "../../lib/reviews";
import type {
  AiSummary,
  AiSummaryPoint,
  ReviewScope
} from "../../types/reviews";
import { SrOnly } from "./shared/primitives";
import {
  accentText,
  accentWash,
  bodyFont,
  border,
  fg,
  muted,
  success,
  surface,
  titleFont
} from "./shared/tokens";

interface AiSummaryCardProps {
  summary: AiSummary | null | undefined;
  /** The scope the surrounding section shows; `all` labels it "retail reviews". */
  scope: ReviewScope;
  className?: string;
}

const Card = styled.section`
  display: grid;
  align-content: start;
  gap: 12px;
  padding: 20px;
  border: 1px solid ${border};
  border-radius: 12px;
  background: linear-gradient(
    135deg,
    ${accentWash},
    ${surface} 55%,
    ${surface}
  );
`;

const Label = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-family: ${titleFont};
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: ${accentText};
  svg {
    width: 14px;
    height: 14px;
  }
`;

const Headline = styled.h3`
  margin: 0;
  font-family: ${bodyFont};
  font-size: 15px;
  font-weight: 500;
  color: ${fg};
`;

const Summary = styled.p`
  margin: 0;
  font-family: ${bodyFont};
  font-size: 14px;
  line-height: 1.6;
  color: ${muted};
`;

const Points = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Chip = styled.li`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 10px;
  border: 1px solid ${border};
  border-radius: 999px;
  background: ${surface};
  font-family: ${bodyFont};
  font-size: 12px;
  color: ${fg};
  .pro {
    color: ${success};
  }
  .con {
    color: ${accentText};
  }
  .mentions {
    margin-left: 4px;
    font-family: ${titleFont};
    font-size: 11px;
    color: ${muted};
    font-variant-numeric: tabular-nums;
  }
`;

const Point = ({
  point,
  tone
}: {
  point: AiSummaryPoint;
  tone: "pro" | "con";
}) => (
  <Chip>
    <span aria-hidden="true" className={tone}>
      {tone === "pro" ? "+" : "−"}
    </span>
    <SrOnly>{tone === "pro" ? "Pro: " : "Con: "}</SrOnly>
    {point.label}
    <span className="mentions">
      {point.mentions}
      <SrOnly> mentions</SrOnly>
    </span>
  </Chip>
);

/**
 * AI summary of the retail reviews. Renders nothing until the backend has
 * one (M7) and never in the wholesale-only scope.
 */
export const AiSummaryCard = ({
  summary,
  scope,
  className
}: AiSummaryCardProps) => {
  if (!summary || scope === "wholesale") return null;
  const count = summary.review_count || 0;
  const label =
    scope === "all"
      ? `AI summary of ${pluralize(count, "retail review")}`
      : `AI summary of ${pluralize(count, "review")}`;
  const points = [
    ...(summary.pros || []).map((p) => ({ p, tone: "pro" as const })),
    ...(summary.cons || []).map((p) => ({ p, tone: "con" as const }))
  ];

  return (
    <Card aria-label={label} className={className}>
      <Label>
        <AutoAwesomeIcon aria-hidden="true" />
        {label}
      </Label>
      {summary.headline && <Headline>{summary.headline}</Headline>}
      {summary.summary && <Summary>{summary.summary}</Summary>}
      {points.length > 0 && (
        <Points>
          {points.map(({ p, tone }) => (
            <Point key={`${tone}-${p.label}`} point={p} tone={tone} />
          ))}
        </Points>
      )}
    </Card>
  );
};

export default AiSummaryCard;
