import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import styled from "@emotion/styled";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import {
  DEFAULT_REVIEW_SORT,
  isReviewsDisabledError,
  parseQuestionHash,
  parseReviewHash,
  pluralize,
  questionAnchorId,
  reviewAnchorId,
  REVIEWS_ENABLED,
  REVIEWS_PER_PAGE
} from "../../lib/reviews";
import {
  useProductReviews,
  useReviewForm,
  useReviewSummary,
  useReviewUserId
} from "../../hooks/useReviews";
import { useQuestions } from "../../hooks/useQuestions";
import type {
  ReviewPhoto,
  ReviewScope,
  ReviewSort,
  StarRating
} from "../../types/reviews";
import { AiSummaryCard } from "./AiSummaryCard";
import { LightboxState, MediaLightbox } from "./MediaLightbox";
import { AskQuestionForm, QuestionsList } from "./Questions";
import { REVIEWS_SECTION_ID } from "./RatingSummary";
import { ReviewCard } from "./ReviewCard";
import { ReviewMediaStrip } from "./ReviewMediaStrip";
import { AttributeBars, RatingOverview } from "./ReviewsOverview";
import {
  CardSkeleton,
  EmptyBox,
  ErrorState,
  ShowMoreButton
} from "./ReviewStates";
import { ReviewsToolbar } from "./ReviewsToolbar";
import { WriteReviewButton } from "./WriteReviewButton";
import { PillButton, Skeleton } from "./shared/primitives";
import { useNearViewport } from "./shared/useNearViewport";
import {
  bodyFont,
  border,
  fg,
  mq,
  muted,
  srOnly,
  star,
  titleFont
} from "./shared/tokens";

interface ReviewsSectionProps {
  /** Product slug (or id). Must match the SSR prefetch key. */
  productId: string | undefined;
  productName?: string;
  /** Wholesale PDPs show all channels plus a "Wholesale only" chip. */
  wholesale?: boolean;
  className?: string;
}

/* Layout ------------------------------------------------------------- */

const Section = styled.section`
  width: 100%;
  max-width: 1200px;
  box-sizing: border-box;
  margin: 48px auto 0;
  padding: 0 16px;
  scroll-margin-top: 96px;
  font-family: ${bodyFont};
  color: ${fg};
  text-align: left;
`;

const Stack = styled.div<{ $gap?: number }>`
  display: grid;
  gap: ${(p) => p.$gap ?? 28}px;
`;

const HeaderRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px 16px;
  border-bottom: 1px solid ${border};
  .write {
    margin-bottom: 8px;
  }
`;

const SrHeading = styled.h2`
  ${srOnly}
`;

const VisibleHeading = styled.h2`
  display: inline-block;
  margin: 0 0 -1px;
  padding-bottom: 12px;
  border-bottom: 2px solid ${star};
  font-family: ${titleFont};
  font-size: 14px;
  font-weight: normal;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${fg};
  &:focus {
    outline: none;
  }
`;

const SectionTabs = styled(Tabs)`
  min-height: 0;
  margin-bottom: -1px;
  .MuiTabs-flexContainer {
    gap: 24px;
  }
  .MuiTabs-indicator {
    height: 2px;
    background-color: ${star};
  }
  .MuiTab-root {
    min-width: 0;
    min-height: 44px;
    padding: 8px 0 12px;
    font-family: ${titleFont};
    font-size: 14px;
    line-height: 20px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: ${muted};
    opacity: 1;
  }
  .MuiTab-root.Mui-selected {
    color: ${fg};
  }
  .MuiTab-root.Mui-focusVisible {
    outline: 2px solid ${(p) => (p.theme.isDarkMode ? "#FFDA17" : "#a8490e")};
    outline-offset: 2px;
  }
`;

const OverviewGrid = styled.div<{ $columns: number }>`
  display: grid;
  align-items: start;
  gap: 32px;
  ${(p) => (p.$columns === 1 ? "max-width: 384px;" : "")}
  ${mq.sm} {
    ${(p) =>
      p.$columns >= 2
        ? "grid-template-columns: repeat(2, minmax(0, 1fr));"
        : ""}
    .ai-span {
      ${(p) => (p.$columns === 3 ? "grid-column: span 2;" : "")}
    }
  }
  ${mq.md} {
    ${(p) =>
      p.$columns === 3
        ? "grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr) minmax(0, 1.3fr);"
        : ""}
    .ai-span {
      grid-column: auto;
    }
  }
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

const QuestionsPanel = styled.div`
  display: grid;
  align-items: start;
  gap: 32px;
  ${mq.md} {
    grid-template-columns: minmax(0, 1fr) 320px;
    .ask {
      position: sticky;
      top: 96px;
    }
  }
`;

const OverviewSkeleton = () => (
  <OverviewGrid $columns={2} aria-hidden="true">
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
  </OverviewGrid>
);

type SectionTab = "reviews" | "questions";

interface SectionHash {
  /** `#questions` or `#question-<id>`: open the Questions tab. */
  questions: boolean;
  questionId: number | null;
  /** `#review-<id>` (the Google review feed): show that review. */
  reviewId: number | null;
}

const readSectionHash = (): SectionHash => {
  if (typeof window === "undefined") {
    return { questions: false, questionId: null, reviewId: null };
  }
  const hash = window.location.hash;
  const questionId = parseQuestionHash(hash);
  return {
    questions: hash === "#questions" || questionId !== null,
    questionId,
    reviewId: parseReviewHash(hash)
  };
};

/** Pages to load while looking for a deep-linked question before giving up. */
const MAX_DEEP_LINK_PAGES = 10;
/**
 * The same for a deep-linked review. There is no single-review endpoint, so
 * the list is paged (REVIEWS_PER_PAGE each) until the review turns up.
 */
const MAX_REVIEW_DEEP_LINK_PAGES = 20;

/**
 * The PDP reviews block (`#reviews`): MUI tabs `Reviews (N)` /
 * `Questions (M)` (the Questions tab is left out while Q&A is switched off,
 * 503). Reviews: overview, attribute bars, AI summary, photo strip, toolbar,
 * review list and "Show more". The summary loads right away; the lists wait
 * until the section nears the viewport unless SSR already put them in the
 * cache.
 *
 * Compliance: default sort is "Most helpful", low ratings are never hidden,
 * and the channel split is by buyer, never by rating.
 */
export const ReviewsSection = (props: ReviewsSectionProps) => {
  if (!REVIEWS_ENABLED || !props.productId) return null;
  return <ReviewsSectionInner {...props} />;
};

const ReviewsSectionInner = ({
  productId,
  productName,
  wholesale = false,
  className
}: ReviewsSectionProps) => {
  const uid = useId();
  const headingId = `${uid}-heading`;
  const tabId = (name: SectionTab) => `${uid}-tab-${name}`;
  const panelId = (name: SectionTab) => `${uid}-panel-${name}`;
  const sectionRef = useRef<HTMLElement>(null);
  const nearViewport = useNearViewport(sectionRef);

  const [wholesaleOnly, setWholesaleOnly] = useState(false);
  const [rating, setRating] = useState<StarRating | null>(null);
  const [withPhotos, setWithPhotos] = useState(false);
  const [written, setWritten] = useState(false);
  const [sort, setSort] = useState<ReviewSort>(DEFAULT_REVIEW_SORT);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [tab, setTab] = useState<SectionTab>("reviews");
  const [targetQuestionId, setTargetQuestionId] = useState<number | null>(null);
  const [wantsQuestions, setWantsQuestions] = useState(false);
  const [targetReviewId, setTargetReviewId] = useState<number | null>(null);

  const requestedScope: ReviewScope = wholesale
    ? wholesaleOnly
      ? "wholesale"
      : "all"
    : "retail";

  // Leaving wholesale mode (sign-out) resets the wholesale-only chip.
  useEffect(() => {
    if (!wholesale) setWholesaleOnly(false);
  }, [wholesale]);

  const summaryQuery = useReviewSummary(productId, requestedScope);
  // Signed-in only: tells us which review is the viewer's own (no voting on it).
  const userId = useReviewUserId();
  const formQuery = useReviewForm(productId, { enabled: !!userId });
  const ownReviewId = formQuery.data?.existing_review?.id ?? null;
  const summary = summaryQuery.data;
  // The API answers 403 for non-wholesale tokens; the hook falls back to retail.
  const scope: ReviewScope = summary?.scope || requestedScope;
  const hasRatings = (summary?.ratings_count || 0) > 0;

  const filters = useMemo(
    () => ({
      scope: requestedScope,
      sort,
      rating: rating ? [rating] : [],
      with_photos: withPhotos,
      written,
      per_page: REVIEWS_PER_PAGE
    }),
    [requestedScope, sort, rating, withPhotos, written]
  );

  const listQuery = useProductReviews(productId, filters, {
    enabled:
      (nearViewport || targetReviewId !== null) &&
      summaryQuery.isSuccess &&
      hasRatings
  });

  const reviews = useMemo(
    () => (listQuery.data?.pages || []).flatMap((page) => page.data || []),
    [listQuery.data]
  );
  const lastPage = listQuery.data?.pages?.[listQuery.data.pages.length - 1];
  const totalCount = lastPage?.meta?.total_count ?? 0;
  const attributes = summary?.attributes || [];
  const filtersActive = !!rating || withPhotos || written;

  const clearFilters = () => {
    setRating(null);
    setWithPhotos(false);
    setWritten(false);
  };

  const toggleWholesaleOnly = (value: boolean) => {
    setWholesaleOnly(value);
    setRating(null);
  };

  const openPhotos = (photos: ReviewPhoto[], index: number) =>
    setLightbox({ photos, index });

  const countLine = (() => {
    if (!listQuery.data) return "";
    const noun =
      (scope === "wholesale" ? "wholesale " : "") +
      (written ? "written review" : "review");
    const parts = [
      totalCount > reviews.length
        ? `Showing ${reviews.length} of ${pluralize(totalCount, noun)}`
        : `Showing ${pluralize(reviews.length, noun)}`
    ];
    if (rating) parts.push(`${rating}★`);
    if (withPhotos) parts.push("with photos");
    return parts.join(" · ");
  })();

  /* Questions (M6) -------------------------------------------------- */

  const questionsQuery = useQuestions(productId, {
    enabled: nearViewport || wantsQuestions
  });
  const questionPages = questionsQuery.data?.pages;
  // No tab before the first page arrives, nor while Q&A is switched off (503).
  // Other failures keep the tab, so QuestionsList can offer a retry.
  const showQuestions =
    !isReviewsDisabledError(questionsQuery.error) &&
    (!!questionPages || questionsQuery.isError);
  const questionsTotal =
    questionPages?.[0]?.meta?.total_count ??
    questionPages?.reduce((sum, page) => sum + (page.data?.length || 0), 0) ??
    0;

  // Deep links from the answer email (`#question-<id>`), "Sign in to ask"
  // (`#questions`) and the Google review feed (`#review-<id>`).
  useEffect(() => {
    const apply = () => {
      const { questions, questionId, reviewId } = readSectionHash();
      if (reviewId !== null) {
        // Back to the unfiltered list, so filters can't hide the review.
        setWholesaleOnly(false);
        setRating(null);
        setWithPhotos(false);
        setWritten(false);
        setTab("reviews");
        setTargetReviewId(reviewId);
        sectionRef.current?.scrollIntoView({ block: "start" });
        return;
      }
      if (!questions) return;
      setWantsQuestions(true);
      setTab("questions");
      setTargetQuestionId(questionId);
      sectionRef.current?.scrollIntoView({ block: "start" });
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  // Once the deep-linked question is loaded, scroll to it and focus it;
  // load more pages while it isn't there yet.
  const {
    hasNextPage: moreQuestions,
    isFetchingNextPage: loadingMoreQuestions,
    fetchNextPage: fetchMoreQuestions
  } = questionsQuery;
  useEffect(() => {
    if (targetQuestionId === null || !showQuestions || tab !== "questions") {
      return;
    }
    const found = questionPages?.some((page) =>
      (page.data || []).some((question) => question.id === targetQuestionId)
    );
    if (found) {
      const timer = window.setTimeout(() => {
        const node = document.getElementById(
          questionAnchorId(targetQuestionId)
        );
        if (!node) return;
        node.scrollIntoView({ block: "start" });
        node.focus({ preventScroll: true });
        setTargetQuestionId(null);
      }, 0);
      return () => window.clearTimeout(timer);
    }
    if (moreQuestions && (questionPages?.length || 0) < MAX_DEEP_LINK_PAGES) {
      if (!loadingMoreQuestions) fetchMoreQuestions();
      return;
    }
    // Not found (no longer public): the tab is open, that's all we can do.
    setTargetQuestionId(null);
  }, [
    targetQuestionId,
    showQuestions,
    tab,
    questionPages,
    moreQuestions,
    loadingMoreQuestions,
    fetchMoreQuestions
  ]);

  // Once the deep-linked review is loaded, scroll to it and focus it; load
  // more pages while it isn't there yet.
  const reviewPages = listQuery.data?.pages;
  const {
    hasNextPage: moreReviews,
    isFetchingNextPage: loadingMoreReviews,
    fetchNextPage: fetchMoreReviews,
    isPreviousData: staleReviewPages,
    isError: reviewsFailed
  } = listQuery;
  const summaryFailed = summaryQuery.isError;
  const summaryLoaded = summaryQuery.isSuccess;
  useEffect(() => {
    if (targetReviewId === null) return;
    // Nothing to show: no reviews, or the summary or list failed to load.
    if (
      summaryFailed ||
      (summaryLoaded && !hasRatings) ||
      (reviewsFailed && !reviewPages)
    ) {
      setTargetReviewId(null);
      return;
    }
    // Wait for the unfiltered list (not the previous filters' pages), and
    // for the Reviews tab, where the cards render.
    if (!reviewPages || staleReviewPages) return;
    if (showQuestions && tab !== "reviews") return;
    const found = reviewPages.some((page) =>
      (page.data || []).some((review) => review.id === targetReviewId)
    );
    if (found) {
      const timer = window.setTimeout(() => {
        const node = document.getElementById(reviewAnchorId(targetReviewId));
        if (!node) return;
        node.scrollIntoView({ block: "start" });
        node.focus({ preventScroll: true });
        setTargetReviewId(null);
      }, 0);
      return () => window.clearTimeout(timer);
    }
    if (moreReviews && reviewPages.length < MAX_REVIEW_DEEP_LINK_PAGES) {
      if (!loadingMoreReviews) fetchMoreReviews();
      return;
    }
    if (loadingMoreReviews) return;
    // Not found (unpublished, or too far down): the list is showing.
    setTargetReviewId(null);
  }, [
    targetReviewId,
    summaryFailed,
    summaryLoaded,
    hasRatings,
    reviewsFailed,
    reviewPages,
    staleReviewPages,
    showQuestions,
    tab,
    moreReviews,
    loadingMoreReviews,
    fetchMoreReviews
  ]);

  const showAi = !!summary?.ai_summary && scope !== "wholesale";
  const overviewColumns = 1 + (attributes.length ? 1 : 0) + (showAi ? 1 : 0);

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
            productName={productName}
            onOpenPhoto={openPhotos}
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
          <OverviewSkeleton />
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

    const toolbar = (
      <ReviewsToolbar
        withPhotos={withPhotos}
        onWithPhotos={setWithPhotos}
        written={written}
        onWritten={setWritten}
        showWholesaleFilter={wholesale && (scope !== "retail" || wholesaleOnly)}
        wholesaleOnly={wholesaleOnly}
        onWholesaleOnly={toggleWholesaleOnly}
        rating={rating}
        onClearRating={() => setRating(null)}
        sort={sort}
        onSort={setSort}
      />
    );

    if (!hasRatings) {
      return (
        <>
          {wholesaleOnly && toolbar}
          <EmptyBox>
            <p>
              {wholesaleOnly
                ? "No wholesale reviews yet."
                : "No reviews yet. Bought this? Your review helps the next person."}
            </p>
            {!wholesaleOnly && (
              <WriteReviewButton
                productId={productId}
                productName={productName}
              />
            )}
          </EmptyBox>
        </>
      );
    }

    return (
      <>
        <OverviewGrid $columns={overviewColumns}>
          <RatingOverview
            summary={summary}
            activeRating={rating}
            onSelectRating={setRating}
          />
          <AttributeBars attributes={attributes} />
          {showAi && (
            <AiSummaryCard
              summary={summary.ai_summary}
              scope={scope}
              className="ai-span"
            />
          )}
        </OverviewGrid>

        <ReviewMediaStrip
          photos={summary.latest_photos || []}
          totalCount={summary.photos_count}
          productName={productName}
          onOpen={(index) => openPhotos(summary.latest_photos || [], index)}
          onShowAll={() => setWithPhotos(true)}
        />

        <Stack $gap={12}>
          {toolbar}
          <CountLine aria-live="polite">{countLine}</CountLine>
        </Stack>

        <Stack $gap={24}>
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

  const reviewsLabel = `Reviews${
    hasRatings ? ` (${summary?.ratings_count})` : ""
  }`;
  const activeTab: SectionTab = showQuestions ? tab : "reviews";

  return (
    <Section
      id={REVIEWS_SECTION_ID}
      ref={sectionRef}
      aria-labelledby={headingId}
      className={className}
    >
      <Stack>
        <HeaderRow>
          {showQuestions ? (
            <>
              <SrHeading id={headingId} tabIndex={-1} data-reviews-heading>
                {reviewsLabel} and questions
              </SrHeading>
              <SectionTabs
                value={activeTab}
                onChange={(_, value: SectionTab) =>
                  setTab(value === "questions" ? "questions" : "reviews")
                }
                aria-labelledby={headingId}
              >
                <Tab
                  disableRipple
                  value="reviews"
                  label={reviewsLabel}
                  id={tabId("reviews")}
                  aria-controls={panelId("reviews")}
                />
                <Tab
                  disableRipple
                  value="questions"
                  // The count only once the questions have loaded.
                  label={
                    questionPages
                      ? `Questions (${questionsTotal})`
                      : "Questions"
                  }
                  id={tabId("questions")}
                  aria-controls={panelId("questions")}
                />
              </SectionTabs>
            </>
          ) : (
            <VisibleHeading id={headingId} tabIndex={-1} data-reviews-heading>
              {reviewsLabel}
            </VisibleHeading>
          )}
          {hasRatings && (
            <WriteReviewButton
              productId={productId}
              productName={productName}
              size="sm"
              className="write"
            />
          )}
        </HeaderRow>

        {showQuestions ? (
          activeTab === "reviews" ? (
            <Stack
              role="tabpanel"
              id={panelId("reviews")}
              aria-labelledby={tabId("reviews")}
            >
              {renderBody()}
            </Stack>
          ) : (
            <QuestionsPanel
              role="tabpanel"
              id={panelId("questions")}
              aria-labelledby={tabId("questions")}
            >
              <QuestionsList query={questionsQuery} />
              <AskQuestionForm
                productId={productId as string}
                productName={productName}
                className="ask"
              />
            </QuestionsPanel>
          )
        ) : (
          renderBody()
        )}
      </Stack>

      <MediaLightbox
        state={lightbox}
        onClose={() => setLightbox(null)}
        productName={productName}
      />
    </Section>
  );
};

export default ReviewsSection;
