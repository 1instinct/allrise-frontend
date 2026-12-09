import { toPlainParagraphs } from "./text";

// Client for the spree_crowdfunding public API. Every campaign fact comes
// from the API; nothing here knows a goal, a price or a fee rule.

export interface Tier {
  id: number | string;
  variant_id: number | string;
  title: string;
  description?: string | null;
  price: string;
  limit: number | null;
  claimed: number;
  remaining: number | null;
  sold_out: boolean;
}

export interface Campaign {
  slug: string;
  name: string;
  summary?: string | null;
  story?: string | null;
  image_url?: string | null;
  status: string;
  currency: string;
  goal_amount: string;
  pledged_amount: string;
  backers_count: number;
  percent_funded: number;
  starts_at?: string | null;
  ends_at?: string | null;
  seconds_left: number;
  funding_model?: string;
  open: boolean;
  terms_url?: string | null;
  fine_print?: string | null;
  fees?: { percent: string | number; fixed: string | number; currency: string };
  tiers: Tier[];
}

export const CARD_BOX_SLUG =
  process.env.NEXT_PUBLIC_CARD_BOX_CAMPAIGN_SLUG || "card-box";

const apiBase = () =>
  process.env.NEXT_PUBLIC_SPREE_API_URL || "http://localhost:3001";

/** Accepts a JSON:API envelope (data.attributes) or a flat object. */
export const normalizeCampaign = (json: any): Campaign | null => {
  if (!json || typeof json !== "object") return null;
  const raw = json.data?.attributes ?? json.data ?? json;
  if (!raw || typeof raw.slug !== "string") return null;
  return {
    ...raw,
    backers_count: Number(raw.backers_count) || 0,
    percent_funded: Number(raw.percent_funded) || 0,
    seconds_left: Math.max(0, Number(raw.seconds_left) || 0),
    open: raw.open === true,
    tiers: Array.isArray(raw.tiers) ? raw.tiers : []
  } as Campaign;
};

/** Returns null for a 404 (draft, canceled or unknown). Throws on other failures. */
export const fetchCampaign = async (slug: string): Promise<Campaign | null> => {
  const res = await fetch(
    `${apiBase()}/api/v2/storefront/crowdfunding/campaigns/${encodeURIComponent(
      slug
    )}`,
    { headers: { Accept: "application/json" } }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Campaign request failed (${res.status})`);
  return normalizeCampaign(await res.json());
};

export const formatMoney = (amount: string | number, currency: string) => {
  const n = Number(amount);
  const value = Number.isFinite(n) ? n : 0;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2
    }).format(value);
  } catch {
    return `${value} ${currency}`;
  }
};

/** For the bar only. The number shown to people is never clamped. */
export const clampPercent = (p: number) => Math.min(100, Math.max(0, p));

export const timeLeftLabel = (seconds: number): string => {
  if (seconds <= 0) return "Ended";
  const days = Math.floor(seconds / 86400);
  if (days >= 1) return days === 1 ? "1 day left" : `${days} days left`;
  const hours = Math.floor(seconds / 3600);
  if (hours >= 1) return hours === 1 ? "1 hour left" : `${hours} hours left`;
  const mins = Math.max(1, Math.floor(seconds / 60));
  return mins === 1 ? "1 minute left" : `${mins} minutes left`;
};

/** Only site paths and https links are allowed. */
export const safeHref = (url?: string | null): string | null => {
  if (!url) return null;
  const u = url.trim();
  if (u.startsWith("/") && !u.startsWith("//")) return u;
  try {
    return new URL(u).protocol === "https:" ? u : null;
  } catch {
    return null;
  }
};

export const finePrintParagraphs = toPlainParagraphs;

export const tierAvailable = (t: Tier) =>
  !t.sold_out && (t.remaining === null || t.remaining > 0);

export type PledgeState =
  | { canPledge: true }
  | { canPledge: false; reason: string };

export const pledgeState = (c: Campaign): PledgeState => {
  if (c.status === "funded")
    return { canPledge: false, reason: "This campaign is funded and closed." };
  if (c.status !== "live")
    return { canPledge: false, reason: "This campaign is closed." };
  if (!c.open) {
    if (c.seconds_left <= 0 && c.ends_at)
      return { canPledge: false, reason: "This campaign has ended." };
    return {
      canPledge: false,
      reason: "This campaign is not accepting pledges right now."
    };
  }
  if (!c.tiers.some(tierAvailable))
    return { canPledge: false, reason: "Every tier is sold out." };
  return { canPledge: true };
};
