import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { addItemToCart } from "@hooks/useCart";
import {
  Campaign,
  finePrintParagraphs,
  formatMoney,
  pledgeState,
  safeHref,
  tierAvailable
} from "@lib/crowdfunding";
import { Ack, Alert, Aside, FinePrint, PledgeButton } from "./Campaign.styles";
import { TierList } from "./TierList";

export const PledgeForm = ({ campaign }: { campaign: Campaign }) => {
  const router = useRouter();
  const state = pledgeState(campaign);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tier = campaign.tiers.find((t) => String(t.id) === selectedId);
  const terms = safeHref(campaign.terms_url);
  const paragraphs = finePrintParagraphs(campaign.fine_print);
  const ready =
    state.canPledge && !!tier && tierAvailable(tier) && acknowledged;

  const pledge = async () => {
    if (!ready || !tier) return;
    setBusy(true);
    setError(null);
    try {
      await addItemToCart({ variant_id: String(tier.variant_id), quantity: 1 });
      await router.push("/cart");
    } catch (e) {
      setError(
        e instanceof Error && e.message
          ? e.message
          : "Could not add this tier to your cart."
      );
      setBusy(false);
    }
  };

  return (
    <Aside aria-labelledby="pledge-heading">
      <h2 id="pledge-heading">Choose a tier</h2>
      {!state.canPledge && <Alert role="status">{state.reason}</Alert>}
      <TierList
        tiers={campaign.tiers}
        currency={campaign.currency}
        selectedId={selectedId}
        onSelect={setSelectedId}
        disabled={!state.canPledge}
      />
      <FinePrint>
        <h3>Fine print</h3>
        {paragraphs.length === 0 ? (
          <p>The campaign has not published its fine print yet.</p>
        ) : (
          paragraphs.map((p, i) => <p key={i}>{p}</p>)
        )}
        {terms ? (
          <p>
            <a href={terms} target="_blank" rel="noopener noreferrer">
              Terms and Conditions (opens in a new tab)
            </a>
          </p>
        ) : (
          <p>The Terms and Conditions link has not been published yet.</p>
        )}
      </FinePrint>
      <Ack>
        <input
          type="checkbox"
          checked={acknowledged}
          onChange={(e) => setAcknowledged(e.target.checked)}
          disabled={!state.canPledge}
        />
        <span>I have read the fine print and the Terms and Conditions.</span>
      </Ack>
      <PledgeButton type="button" onClick={pledge} disabled={!ready || busy}>
        {busy
          ? "Adding to cart"
          : tier
          ? `Pledge ${formatMoney(tier.price, campaign.currency)}`
          : "Pledge"}
      </PledgeButton>
      <div aria-live="assertive">
        {error && (
          <Alert role="alert">
            {error} <Link href="/cart">Review your cart</Link>
          </Alert>
        )}
      </div>
    </Aside>
  );
};
