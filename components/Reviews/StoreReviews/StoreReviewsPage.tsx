import React, { useMemo, useState } from "react";
import styled from "@emotion/styled";
import {
  DEFAULT_REVIEW_SORT,
  isReviewsDisabledError,
  pluralize,
  STORE_NAME,
  STORE_REVIEWS_PER_PAGE
} from "../../../lib/reviews";
import { useReviewUserId } from "../../../hooks/useReviews";
import {
  useStoreReviewForm,
  useStoreReviews,
  useStoreReviewSummary
} from "../../../hooks/useStoreReviews";
import type { ReviewSort, StarRating } from "../../../types/reviews";
import { ReviewCard } from "../ReviewCard";
import { AttributeBars, RatingOverview } from "../ReviewsOverview";
import {
  CardSkeleton,
  EmptyBox,
  ErrorState,
  ShowMoreButton
} from "../ReviewStates";
import { ReviewsToolbar } from "../ReviewsToolbar";
import {
  BodyText,
  Eyebrow,
  PageContainer,
  PillButton,
  PillLink,
  Skeleton,
  SrOnly,
  TitleHeading
} from "../shared/primitives";
import { border, mq, muted, surface } from "../shared/tokens";
import { ReviewUsButton } from "./ReviewUsButton";

/** Store reviews have no photos; ReviewCard still wants a handler. */
const noPhotos = () => undefined;

const Unavailable = styled(PageContainer)`
  display: grid;
  justify-items: center;
  gap: 16px;
  padding-top: 96px;
  padding-bottom: 96px;
  text-align: center;
`;

/** Shown when the API says store reviews are switched off (503). */
export const StoreReviewsUnavailable = () => (
  <Unavailable>
    <Eyebrow>404</Eyebrow>
    <TitleHeading as="h1" $size={24}>
      Page not found
    </TitleHeading>
    <BodyText $muted style={{ maxWidth: 384 }}>
      This page isn&apos;t available right now.
    </BodyText>
    <PillLink href="/">Go to the homepage</PillLink>
  </Unavailable>
);

const Page = styled(PageContainer)`
  display: grid;
  gap: 32px;
  padding-top: 32px;
  padding-bottom: 32px;
  ${mq.sm} {
    padding-top: 48px;
    padding-bottom: 48px;
  }
`;

const Header = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid ${border};
  .intro {
    display: grid;
    gap: 8px;
  }
  h1 {
    font-size: 24px;
    ${mq.sm} {
      font-size: 30px;
    }
  }
`;

const Grid = styled.div<{ $two?: boolean; $gap?: number }>`
  display: grid;
  align-items: start;
  gap: ${(p) => p.$gap ?? 32}px;
  ${mq.md} {
    ${(p) =>
      p.$two ? "grid-template-columns: repeat(2, minmax(0, 1fr));" : ""}
  }
`;

const SummaryCard = styled.section<{ $two?: boolean }>`
  display: grid;
  align-items: start;
  gap: 32px;
  padding: 20px;
  border: 1px solid ${border};
  border-radius: 16px;
  background: ${surface};
  ${mq.sm} {
    padding: 28px;
  }
  ${mq.md} {
    ${(p) =>
      p.$two
        ? "grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 48px;"
        : ""}
  }
`;

const Stack = styled.div<{ $gap?: number }>`
  display: grid;
  align-content: start;
  gap: ${(p) => p.$gap ?? 24}px;
`;

const CountLine = styled.p`
  min-height: 1.25rem;
  margin: 0;
  font-size: 14px;
  color: ${muted};
  font-variant-numeric: tabular-nums;
`;

const List = styled.div<{ $dim?: boolean }>`
  display: grid;
  opacity: ${(p) => (p.$dim ? 0.6 : 1)};
  transition: opacity 0.2s;
`;

const SummarySkeleton = () => (
  <Grid $two aria-hidden="true">
    <Stack $gap={8}>
      <Skeleton width={96} height={56} />
      <Skeleton width={112} height={20} />
      <Skeleton width={192} height={16} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Skeleton key={i} width="100%" height={12} />
      ))}
    </Stack>
    <Stack $gap={20}>
      <Skeleton width="100%" height={40} />
      <Skeleton width="100%" height={40} />
    </Stack>
  </Grid>
);

/**
 * `/reviews`: every published (retail) store review. Big average, histogram
 * bars that filter the list, store attribute bars, sort, cards and "Show
 * more". Low ratings are never hidden and the default sort is "Most
 * helpful" (FTC / Google review policies).
 */
export const StoreReviewsPage = () => {
  const [rating, setRating] = useState<StarRating | null>(null);
  const [written, setWritten] = useState(false);
  const [sort, setSort] = useState<ReviewSort>(DEFAULT_REVIEW_SORT);

  const summaryQuery = useStoreReviewSummary();
  const summary = summaryQuery.data;
  const hasRatings = (summary?.ratings_count || 0) > 0;

  const userId = useReviewUserId();
  const formQuery = useStoreReviewForm({ enabled: !!userId });
  const ownReviewId = formQuery.data?.existing_review?.id ?? null;

  const filters = useMemo(
    () => ({
      sort,
      rating: rating ? [rating] : [],
      written,
      per_page: STORE_REVIEWS_PER_PAGE
    }),
    [sort, rating, written]
  );
  const listQuery = useStoreReviews(filters, {
    enabled: summaryQuery.isSuccess && hasRatings
  });

  const reviews = useMemo(
    () => (listQuery.data?.pages || []).flatMap((page) => page.data || []),
    [listQuery.data]
  );
  const lastPage = listQuery.data?.pages?.[listQuery.data.pages.length - 1];
  const totalCount = lastPage?.meta?.total_count ?? 0;
  const attributes = summary?.attributes || [];
  const filtersActive = !!rating || written;

  if (summaryQuery.isError && isReviewsDisabledError(summaryQuery.error)) {
    return <StoreReviewsUnavailable />;
  }

  const clearFilters = () => {
    setRating(null);
    setWritten(false);
  };

  const countLine = (() => {
    if (!listQuery.data) return "";
    const noun = written ? "written review" : "review";
    const parts = [
      totalCount > reviews.length
        ? `Showing ${reviews.length} of ${pluralize(totalCount, noun)}`
        : `Showing ${pluralize(reviews.length, noun)}`
    ];
    if (rating) parts.push(`${rating}★`);
    return parts.join(" · ");
  })();

  const renderList = () => {
    if (listQuery.isError && !listQuery.data) {
      return (
        <ErrorState
          message="We couldn't load the reviews right now."
          onRetry={() => listQuery.refetch()}
        />
      );
    }
    if (!listQuery.data) {
      return (
        <div>
          {[0, 1, 2].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      );
    }
    if (!reviews.length) {
      return (
        <EmptyBox>
          <p>No reviews match these filters.</p>
          {filtersActive && (
            <PillButton $variant="outline" $size="sm" onClick={clearFilters}>
              Clear filters
            </PillButton>
          )}
        </EmptyBox>
      );
    }
    return (
      <List
        $dim={listQuery.isFetching && !listQuery.isFetchingNextPage}
        aria-busy={listQuery.isFetching}
      >
        {reviews.map((review) => (
          <ReviewCard
            key={review.id}
            review={review}
            attributes={attributes}
            onOpenPhoto={noPhotos}
            isOwn={ownReviewId === review.id}
          />
        ))}
      </List>
    );
  };

  const renderBody = () => {
    if (summaryQuery.isLoading || (!summary && summaryQuery.isIdle)) {
      return (
        <>
          <SummarySkeleton />
          <CardSkeleton />
        </>
      );
    }
    if (summaryQuery.isError || !summary) {
      return (
        <ErrorState
          message="We couldn't load reviews right now."
          onRetry={() => summaryQuery.refetch()}
        />
      );
    }
    if (!hasRatings) {
      return (
        <EmptyBox>
          <p>
            No reviews yet. Ordered from us? Your review helps the next person.
          </p>
          <ReviewUsButton />
        </EmptyBox>
      );
    }
    return (
      <>
        <SummaryCard
          aria-labelledby="store-reviews-summary"
          $two={attributes.length > 0}
        >
          <SrOnly as="h2" id="store-reviews-summary">
            Rating summary
          </SrOnly>
          <RatingOverview
            summary={summary}
            activeRating={rating}
            onSelectRating={setRating}
          />
          {attributes.length > 0 && (
            <Stack $gap={16}>
              <Eyebrow>Customers rated</Eyebrow>
              <AttributeBars attributes={attributes} />
            </Stack>
          )}
        </SummaryCard>

        <Stack as="section" aria-labelledby="store-reviews-list">
          <SrOnly as="h2" id="store-reviews-list">
            Reviews
          </SrOnly>
          <Stack $gap={12}>
            <ReviewsToolbar
              showPhotosFilter={false}
              written={written}
              onWritten={setWritten}
              rating={rating}
              onClearRating={() => setRating(null)}
              sort={sort}
              onSort={setSort}
            />
            <CountLine aria-live="polite">{countLine}</CountLine>
          </Stack>
          {renderList()}
          {listQuery.hasNextPage && reviews.length > 0 && (
            <ShowMoreButton
              onClick={() => listQuery.fetchNextPage()}
              loading={listQuery.isFetchingNextPage}
            >
              Show more reviews
            </ShowMoreButton>
          )}
        </Stack>
      </>
    );
  };

  return (
    <Page data-store-reviews>
      <Header>
        <div className="intro">
          <Eyebrow>Customer reviews</Eyebrow>
          <TitleHeading as="h1">Reviews of {STORE_NAME}</TitleHeading>
          <BodyText $muted style={{ maxWidth: 576 }}>
            What customers say about ordering from us. We show every published
            review, whatever the rating.
          </BodyText>
        </div>
        {hasRatings && <ReviewUsButton />}
      </Header>
      {renderBody()}
    </Page>
  );
};

export default StoreReviewsPage;
