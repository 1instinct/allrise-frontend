import React from "react";
import {
  Campaign,
  clampPercent,
  formatMoney,
  timeLeftLabel
} from "@lib/crowdfunding";
import { BarFill, BarTrack, Figure, Figures } from "./Campaign.styles";

export const Progress = ({
  campaign,
  compact = false
}: {
  campaign: Campaign;
  compact?: boolean;
}) => {
  const pct = campaign.percent_funded;
  const ends = campaign.ends_at ? new Date(campaign.ends_at) : null;
  return (
    <div>
      <div
        role="progressbar"
        aria-label="Funding progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clampPercent(pct))}
        aria-valuetext={`${pct} percent of goal`}
      >
        <BarTrack>
          <BarFill pct={clampPercent(pct)} />
        </BarTrack>
      </div>
      <Figures as="dl">
        <Figure>
          <dt>
            Pledged of {formatMoney(campaign.goal_amount, campaign.currency)}{" "}
            goal
          </dt>
          <dd>
            {formatMoney(campaign.pledged_amount, campaign.currency)} ({pct}%)
          </dd>
        </Figure>
        {!compact && (
          <Figure>
            <dt>Backers</dt>
            <dd>{campaign.backers_count}</dd>
          </Figure>
        )}
        <Figure>
          <dt>
            {ends
              ? `Ends ${ends.toLocaleDateString("en-US", {
                  dateStyle: "medium",
                  timeZone: "UTC"
                })} (UTC)`
              : "Deadline"}
          </dt>
          <dd>{timeLeftLabel(campaign.seconds_left)}</dd>
        </Figure>
      </Figures>
    </div>
  );
};
