import { GetStaticPaths, GetStaticProps } from "next";
import { CampaignPage } from "@components/Campaign";
import { Campaign, fetchCampaign } from "@lib/crowdfunding";

interface Props {
  slug: string;
  initial: Campaign | null;
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: "blocking"
});

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = String(params?.slug || "");
  try {
    const initial = await fetchCampaign(slug);
    if (!initial) return { notFound: true, revalidate: 30 };
    return { props: { slug, initial }, revalidate: 15 };
  } catch {
    return { props: { slug, initial: null }, revalidate: 15 };
  }
};

export default function CampaignBySlug({ slug, initial }: Props) {
  return <CampaignPage slug={slug} initial={initial} />;
}
