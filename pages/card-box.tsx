import { GetStaticProps } from "next";
import { CampaignPage } from "@components/Campaign";
import { CARD_BOX_SLUG, Campaign, fetchCampaign } from "@lib/crowdfunding";

interface Props {
  initial: Campaign | null;
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  try {
    return {
      props: { initial: await fetchCampaign(CARD_BOX_SLUG) },
      revalidate: 15
    };
  } catch {
    // Store unreachable: render the page and let the browser retry.
    return { props: { initial: null }, revalidate: 15 };
  }
};

export default function CardBox({ initial }: Props) {
  return <CampaignPage slug={CARD_BOX_SLUG} initial={initial} />;
}
