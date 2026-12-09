import React from "react";
import Head from "next/head";
import Link from "next/link";
import { useCampaign } from "@hooks/useCampaign";
import { Campaign, finePrintParagraphs } from "@lib/crowdfunding";
import { Layout } from "@components/Layout";
import { Loading } from "@components/Loading";
import {
  Body,
  Header,
  HeaderInner,
  Notice,
  Page,
  Story,
  Summary,
  Title
} from "./Campaign.styles";
import { PledgeForm } from "./PledgeForm";
import { Progress } from "./Progress";
import { VerdictCard } from "./VerdictCard";

export const CampaignPage = ({
  slug,
  initial
}: {
  slug: string;
  initial?: Campaign | null;
}) => {
  const { data: campaign, isLoading, isError } = useCampaign(slug, initial);

  let content: JSX.Element;
  if (isLoading) {
    content = <Loading />;
  } else if (!campaign) {
    content = (
      <Notice>
        <h1>
          {isError
            ? "Could not load the campaign"
            : "This campaign is not open yet"}
        </h1>
        <p>
          {isError
            ? "The store did not answer. Try again in a minute."
            : "It has not launched, or it is no longer listed."}
        </p>
        <Link href="/">Back to the home page</Link>
      </Notice>
    );
  } else {
    const story = finePrintParagraphs(campaign.story);
    content = (
      <>
        <Head>
          <title>{campaign.name}</title>
          {campaign.summary && (
            <meta name="description" content={campaign.summary} />
          )}
        </Head>
        <Header>
          <HeaderInner>
            <div>
              <Title>{campaign.name}</Title>
              {campaign.summary && <Summary>{campaign.summary}</Summary>}
              <Progress campaign={campaign} />
            </div>
            <VerdictCard />
          </HeaderInner>
        </Header>
        <Body>
          <Story aria-labelledby="story-heading">
            <h2 id="story-heading">About this campaign</h2>
            {story.length ? (
              story.map((p, i) => <p key={i}>{p}</p>)
            ) : (
              <p>The story has not been written yet.</p>
            )}
          </Story>
          <PledgeForm campaign={campaign} />
        </Body>
      </>
    );
  }

  return (
    <Layout>
      <Page>{content}</Page>
    </Layout>
  );
};
