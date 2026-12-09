import React from "react";
import Head from "next/head";
import Link from "next/link";
import { useQuery } from "react-query";
import { Layout } from "@components/Layout";
import { Progress, VerdictCard } from "@components/Campaign";
import { useCampaign } from "@hooks/useCampaign";
import { HomepageData, fetchHomepage } from "@hooks/useHomepage/useHomepage";
import { Block, sectionsToBlocks } from "@lib/landing";
import {
  Band,
  Button,
  FeatureList,
  H1,
  H2,
  HeroBand,
  HeroGrid,
  Page,
  Prose,
  Section,
  Teaser,
  Wrap
} from "./Landing.styles";

// Shown only when the store cannot be reached or has no sections yet.
// It states what the game is and nothing else: no figures, no claims.
const FALLBACK: Block[] = [
  {
    kind: "hero",
    id: -1,
    title: "Judge real court cases",
    body: [
      "AllRise turns real court decisions into short cases. Read the facts, then rule FOR or AGAINST."
    ],
    cta: null
  }
];

const Body = ({ paragraphs }: { paragraphs: string[] }) =>
  paragraphs.length ? (
    <Prose>
      {paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </Prose>
  ) : null;

const CtaLink = ({
  cta,
  tone
}: {
  cta: { text: string; href: string } | null;
  tone?: "brass" | "ink";
}) =>
  cta ? (
    <Link href={cta.href} passHref legacyBehavior>
      <Button tone={tone}>{cta.text}</Button>
    </Link>
  ) : null;

const CampaignTeaser = ({ slug, title }: { slug: string; title: string }) => {
  const { data: campaign } = useCampaign(slug);
  if (!campaign) return null;
  return (
    <Teaser aria-label={title || campaign.name}>
      <HeroGrid>
        <div>
          <H2>{title || campaign.name}</H2>
          {campaign.summary && (
            <Prose>
              <p>{campaign.summary}</p>
            </Prose>
          )}
          <Progress campaign={campaign} compact />
          <p>
            <Link href={`/campaign/${campaign.slug}`} passHref legacyBehavior>
              <Button>See the tiers and pledge</Button>
            </Link>
          </p>
        </div>
        <VerdictCard />
      </HeroGrid>
    </Teaser>
  );
};

const renderBlock = (b: Block, first: boolean) => {
  switch (b.kind) {
    case "hero":
      return (
        <HeroBand key={b.id}>
          <HeroGrid>
            <div>
              {first ? <H1>{b.title}</H1> : <H2>{b.title}</H2>}
              <Body paragraphs={b.body} />
              <CtaLink cta={b.cta} />
            </div>
            <VerdictCard />
          </HeroGrid>
        </HeroBand>
      );
    case "features":
      return (
        <Section key={b.id}>
          <Wrap>
            {b.title && <H2>{b.title}</H2>}
            <Body paragraphs={b.body} />
            {b.items.length > 0 && (
              <FeatureList>
                {b.items.map((f, i) => (
                  <li key={i}>
                    <strong>{f.title}</strong>
                    <span>{f.description}</span>
                  </li>
                ))}
              </FeatureList>
            )}
          </Wrap>
        </Section>
      );
    case "text":
      return (
        <Section key={b.id}>
          <Wrap>
            {b.title && <H2>{b.title}</H2>}
            <Body paragraphs={b.body} />
          </Wrap>
        </Section>
      );
    case "cta":
      return (
        <Band key={b.id}>
          <Wrap>
            {b.title && <H2>{b.title}</H2>}
            <Body paragraphs={b.body} />
            <CtaLink cta={b.cta} tone="ink" />
          </Wrap>
        </Band>
      );
    case "campaign":
      return <CampaignTeaser key={b.id} slug={b.slug} title={b.title} />;
  }
};

export const Landing = ({
  initialHomepage
}: {
  initialHomepage?: HomepageData | null;
}) => {
  const { data } = useQuery<HomepageData, Error>(["LANDING"], fetchHomepage, {
    initialData: initialHomepage ?? undefined,
    staleTime: 60000,
    retry: 1
  });
  const fromSpree = sectionsToBlocks(data?.homepage_sections);
  const blocks = fromSpree.length ? fromSpree : FALLBACK;
  const firstHero = blocks.findIndex((b) => b.kind === "hero");

  return (
    <Layout>
      <Page>
        <Head>
          <title>{process.env.NEXT_PUBLIC_PAGE_TITLE || "AllRise"}</title>
        </Head>
        <main>{blocks.map((b, i) => renderBlock(b, i === firstHero))}</main>
      </Page>
    </Layout>
  );
};
