import { useQuery } from "react-query";
import { Campaign, fetchCampaign } from "@lib/crowdfunding";

export const campaignKey = (slug: string) => ["CAMPAIGN", slug];

/** Progress polls every 30 seconds; the server caches for 15. */
export const useCampaign = (slug: string, initialData?: Campaign | null) =>
  useQuery<Campaign | null, Error>(
    campaignKey(slug),
    () => fetchCampaign(slug),
    {
      initialData: initialData ?? undefined,
      refetchInterval: 30000,
      staleTime: 15000
    }
  );
