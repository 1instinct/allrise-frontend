import React from "react";
import { Tier, formatMoney, tierAvailable } from "@lib/crowdfunding";
import {
  Radio,
  TierBody,
  TierMeta,
  TierPrice,
  TierRow,
  TierTitle,
  Tiers
} from "./Campaign.styles";

export const TierList = ({
  tiers,
  currency,
  selectedId,
  onSelect,
  disabled = false
}: {
  tiers: Tier[];
  currency: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
  disabled?: boolean;
}) => (
  <Tiers>
    <legend>Choose a tier</legend>
    {tiers.map((t) => {
      const id = String(t.id);
      const available = tierAvailable(t);
      const off = disabled || !available;
      const checked = selectedId === id;
      return (
        <TierRow key={id} checked={checked} disabled={off}>
          <input
            type="radio"
            name="tier"
            id={`tier-${id}`}
            value={id}
            checked={checked}
            disabled={off}
            onChange={() => onSelect(id)}
            aria-describedby={`tier-${id}-meta`}
            aria-label={`${t.title}, ${formatMoney(t.price, currency)}`}
          />
          <TierBody>
            <Radio checked={checked} />
            <span>
              <TierTitle>{t.title}</TierTitle>
              {t.description && <TierMeta>{t.description}</TierMeta>}
            </span>
            <TierPrice>
              {formatMoney(t.price, currency)}
              <small id={`tier-${id}-meta`}>
                {!available
                  ? "Sold out"
                  : t.remaining !== null && t.limit !== null
                  ? `${t.remaining} of ${t.limit} left`
                  : "Available"}
              </small>
            </TierPrice>
          </TierBody>
        </TierRow>
      );
    })}
  </Tiers>
);
