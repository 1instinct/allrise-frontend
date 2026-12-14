import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import styled from "@emotion/styled";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { toast } from "../shared/Toaster";
import {
  formatReviewDate,
  REVIEW_STATUS_LABELS,
  reviewErrorMessage,
  STORE_NAME
} from "../../lib/reviews";
import {
  useDeleteReview,
  useMyReviews,
  useReviewables
} from "../../hooks/useReviews";
import { useStoreReviewForm } from "../../hooks/useStoreReviews";
import type { OwnReview, Reviewable, ReviewStatus } from "../../types/reviews";
import { ReviewComposerSheet } from "./ReviewComposer";
import type { ReviewTarget } from "./ReviewComposer";
import { reviewTargetFromReviewable } from "./OrderItemReview";
import { StoreReviewComposerSheet } from "./StoreReviews/StoreReviewComposerSheet";
import { Stars } from "./shared/Stars";
import {
  BodyText,
  ErrorText,
  PillButton,
  Skeleton,
  TitleHeading
} from "./shared/primitives";
import {
  accentText,
  bodyFont,
  border,
  danger,
  fg,
  focusRing,
  mq,
  muted,
  star,
  subtle,
  success,
  surface,
  titleFont
} from "./shared/tokens";

export type AccountReviewsTab = "to-review" | "mine";

/* Styles -------------------------------------------------------------- */

const Root = styled.div`
  display: grid;
  gap: 16px;
  font-family: ${bodyFont};
  color: ${fg};
  text-align: left;
`;

const AccountTabs = styled(Tabs)`
  min-height: 0;
  border-bottom: 1px solid ${border};
  .MuiTabs-indicator {
    background-color: ${star};
  }
  .MuiTab-root {
    min-height: 44px;
    padding: 8px 12px;
    font-family: ${titleFont};
    font-size: 11px;
    line-height: 16px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: ${muted};
    opacity: 1;
  }
  .MuiTab-root.Mui-selected {
    color: ${fg};
  }
  .MuiTab-root.Mui-focusVisible {
    outline: 2px solid ${accentText};
    outline-offset: -2px;
  }
`;

const List = styled.ul`
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
  &:empty {
    display: none;
  }
`;

const Row = styled.li`
  display: grid;
  gap: 12px;
  padding: 16px;
  border: 1px solid ${border};
  border-radius: 12px;
  background: ${surface};
`;

const ToReviewLi = styled(Row)`
  grid-template-columns: 64px minmax(0, 1fr);
  align-items: center;
  column-gap: 16px;
  .write {
    grid-column: span 2;
    justify-self: start;
  }
  ${mq.sm} {
    grid-template-columns: 64px minmax(0, 1fr) auto;
    .write {
      grid-column: auto;
      justify-self: end;
    }
  }
`;

const Info = styled.div`
  display: grid;
  flex: 1;
  gap: 6px;
  min-width: 0;
  .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 14px;
    font-weight: 700;
    color: ${fg};
    text-decoration: none;
    text-underline-offset: 4px;
    border-radius: 2px;
  }
  a.name:hover {
    text-decoration: underline;
  }
  a.name {
    ${(p) => focusRing(p)}
  }
  .meta {
    font-size: 12px;
    color: ${muted};
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .rating {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: ${muted};
  }
  .title {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    color: ${fg};
  }
  .body {
    display: -webkit-box;
    margin: 0;
    overflow: hidden;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    font-size: 14px;
    white-space: pre-line;
    overflow-wrap: anywhere;
    color: ${fg};
  }
  .points {
    color: ${accentText};
  }
`;

const Top = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 16px;
`;

const Buttons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const ThumbImg = styled.img`
  flex-shrink: 0;
  width: 64px;
  height: 80px;
  border-radius: 8px;
  background: ${subtle};
  object-fit: cover;
`;

const ThumbPlaceholder = styled.span`
  flex-shrink: 0;
  width: 64px;
  height: 80px;
  border-radius: 8px;
  background: radial-gradient(
    circle at 50% 100%,
    ${(p) => p.theme.colors.brand.primary},
    ${(p) => p.theme.colors.brand.secondary}
  );
`;

const Thumb = ({ src, alt }: { src?: string | null; alt: string }) =>
  src ? (
    <ThumbImg src={src} alt={alt} />
  ) : (
    <ThumbPlaceholder aria-hidden="true" />
  );

const StatusBadge = styled.span<{ $status: ReviewStatus }>`
  flex-shrink: 0;
  padding: 1px 8px;
  border: 1px solid
    ${(p) =>
      p.$status === "published"
        ? success(p)
        : p.$status === "pending"
        ? p.theme.colors.brand.secondary
        : border(p)};
  border-radius: 999px;
  font-family: ${titleFont};
  font-size: 10px;
  line-height: 16px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${(p) =>
    p.$status === "published"
      ? success(p)
      : p.$status === "pending"
      ? fg(p)
      : muted(p)};
  background: ${(p) =>
    p.$status === "pending"
      ? p.theme.isDarkMode
        ? "rgba(244, 183, 63, 0.18)"
        : "rgba(244, 183, 63, 0.3)"
      : p.$status === "published"
      ? "transparent"
      : subtle(p)};
`;

const PhotoList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
  img {
    width: 48px;
    height: 48px;
    border-radius: 6px;
    background: ${subtle};
    object-fit: cover;
  }
`;

const ConfirmBox = styled.div`
  display: grid;
  gap: 12px;
  padding: 12px;
  border: 1px solid ${danger};
  border-radius: 8px;
  background: ${(p) =>
    p.theme.isDarkMode
      ? "rgba(239, 154, 154, 0.08)"
      : "rgba(198, 40, 40, 0.04)"};
  p:focus {
    outline: none;
  }
`;

const NoticeBox = styled.div`
  display: grid;
  justify-items: center;
  gap: 12px;
  padding: 48px 20px;
  border: 1px dashed ${border};
  border-radius: 12px;
  text-align: center;
  font-size: 14px;
  color: ${muted};
  p {
    margin: 0;
  }
  svg {
    width: 32px;
    height: 32px;
    color: ${star};
  }
`;

const StorePrompt = styled.li`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
  border: 1px dashed ${border};
  border-radius: 12px;
`;

const Stack = styled.div<{ $gap?: number }>`
  display: grid;
  gap: ${(p) => p.$gap ?? 12}px;
`;

const Center = styled.div`
  display: flex;
  justify-content: center;
`;

const ListSkeleton = () => (
  <Stack aria-hidden="true">
    {[0, 1, 2].map((i) => (
      <Top
        key={i}
        style={{
          padding: 16,
          border: "1px solid rgba(128,128,128,0.25)",
          borderRadius: 12
        }}
      >
        <Skeleton width={64} height={80} />
        <Stack $gap={8} style={{ flex: 1 }}>
          <Skeleton width="50%" height={16} />
          <Skeleton width="33%" height={12} />
          <Skeleton width={144} height={36} />
        </Stack>
      </Top>
    ))}
  </Stack>
);

const Notice = ({
  children,
  action
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
}) => (
  <NoticeBox>
    {children}
    {action}
  </NoticeBox>
);

/* To review ---------------------------------------------------------- */

const ToReviewRow = ({
  item,
  onWrite
}: {
  item: Reviewable;
  onWrite: (item: Reviewable) => void;
}) => {
  const purchased = formatReviewDate(item.purchased_at);
  return (
    <ToReviewLi>
      <Thumb src={item.image_url} alt="" />
      <Info style={{ gap: 2 }}>
        <Link href={`/${item.slug}`} className="name">
          {item.name}
        </Link>
        {item.variant_label && (
          <span className="meta">{item.variant_label}</span>
        )}
        <span className="meta">
          Order {item.order_number}
          {purchased && ` · Purchased ${purchased}`}
        </span>
      </Info>
      <PillButton
        $variant="outline"
        $size="sm"
        className="write"
        onClick={() => onWrite(item)}
        aria-haspopup="dialog"
        aria-label={`Write a review of ${item.name}`}
      >
        <EditOutlinedIcon aria-hidden="true" />
        Write a review
      </PillButton>
    </ToReviewLi>
  );
};

/* My reviews --------------------------------------------------------- */

const pointsText = (review: OwnReview) => {
  const parts: string[] = [];
  if (review.points?.awarded)
    parts.push(`${review.points.awarded} points earned`);
  if (review.points?.pending) {
    parts.push(`+${review.points.pending} points once it's live`);
  }
  return parts.join(" · ");
};

const MyReviewRow = ({
  review,
  onEdit
}: {
  review: OwnReview;
  onEdit: (review: OwnReview) => void;
}) => {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirmRef = useRef<HTMLParagraphElement>(null);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  const remove = useDeleteReview();
  const date = formatReviewDate(review.published_at);
  const points = pointsText(review);
  const product = review.product;

  useEffect(() => {
    if (confirming) confirmRef.current?.focus();
  }, [confirming]);

  const cancel = () => {
    setConfirming(false);
    setError(null);
    window.requestAnimationFrame(() => deleteButtonRef.current?.focus());
  };

  const confirmDelete = async () => {
    setError(null);
    try {
      await remove.mutateAsync(review.id);
      toast({
        title: "Review deleted",
        description: `Your review of ${product?.name || "this item"} is gone.`
      });
    } catch (err) {
      setError(reviewErrorMessage(err, "delete"));
    }
  };

  return (
    <Row>
      <Top>
        <Thumb src={product?.image_url} alt="" />
        <Info>
          <div className="head">
            {product?.slug ? (
              <Link href={`/${product.slug}`} className="name">
                {product.name}
              </Link>
            ) : (
              <span className="name">{product?.name}</span>
            )}
            <StatusBadge $status={review.status}>
              {REVIEW_STATUS_LABELS[review.status]}
            </StatusBadge>
          </div>
          <div className="rating">
            <Stars value={review.rating} size="sm" />
            {date && <span>{date}</span>}
            {review.variant_label && <span>· {review.variant_label}</span>}
          </div>
          {review.title && <p className="title">{review.title}</p>}
          {review.body ? (
            <p className="body">{review.body}</p>
          ) : (
            <BodyText $muted>Rated without a written review.</BodyText>
          )}
          {review.photos?.length > 0 && (
            <PhotoList aria-label="Your photos">
              {review.photos.map((photo) => (
                <li key={photo.id}>
                  <img
                    src={photo.thumb_url || photo.card_url}
                    alt={
                      photo.alt ||
                      `Your photo of ${product?.name || "the item"}`
                    }
                  />
                </li>
              ))}
            </PhotoList>
          )}
          <span className="meta">
            {review.status_message}
            {points && <span className="points"> · {points}</span>}
          </span>
        </Info>
      </Top>

      {confirming ? (
        <ConfirmBox
          role="group"
          aria-labelledby={`confirm-delete-${review.id}`}
        >
          <BodyText
            id={`confirm-delete-${review.id}`}
            ref={confirmRef}
            tabIndex={-1}
          >
            Delete this review? This can&apos;t be undone. Points you&apos;ve
            already earned stay.
          </BodyText>
          {error && <ErrorText role="alert">{error}</ErrorText>}
          <Buttons>
            <PillButton
              $variant="outline"
              $size="sm"
              onClick={cancel}
              disabled={remove.isLoading}
            >
              Keep it
            </PillButton>
            <PillButton
              $variant="danger"
              $size="sm"
              onClick={confirmDelete}
              disabled={remove.isLoading}
            >
              {remove.isLoading ? "Deleting…" : "Delete review"}
            </PillButton>
          </Buttons>
        </ConfirmBox>
      ) : (
        <Buttons>
          <PillButton
            $variant="outline"
            $size="sm"
            onClick={() => onEdit(review)}
            aria-haspopup="dialog"
            aria-label={`Edit your review of ${product?.name || "this item"}`}
          >
            <EditOutlinedIcon aria-hidden="true" />
            Edit
          </PillButton>
          <PillButton
            ref={deleteButtonRef}
            $variant="danger"
            $size="sm"
            onClick={() => setConfirming(true)}
            aria-label={`Delete your review of ${product?.name || "this item"}`}
          >
            <DeleteOutlineIcon aria-hidden="true" />
            Delete
          </PillButton>
        </Buttons>
      )}
    </Row>
  );
};

/* Store review (M5) --------------------------------------------------- */

/**
 * The customer's store review (from `/store_reviews/form`), with Edit, at the
 * top of "My reviews". With no store review yet, eligible customers get a
 * "Review …" prompt. Store reviews can't be deleted (no endpoint), and
 * earn no points. Renders nothing while store reviews are off (503).
 */
const StoreReviewRow = () => {
  const formQuery = useStoreReviewForm();
  const [open, setOpen] = useState(false);
  const form = formQuery.data;
  if (!form) return null;
  const review = form.existing_review;
  if (!review && !form.eligible) return null;

  const sheet = (
    <StoreReviewComposerSheet open={open} onOpenChange={setOpen} form={form} />
  );

  if (!review) {
    return (
      <StorePrompt>
        <BodyText $muted>
          How was shopping with {STORE_NAME}? Tell other customers.
        </BodyText>
        <PillButton
          $variant="outline"
          $size="sm"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
        >
          <EditOutlinedIcon aria-hidden="true" />
          Review {STORE_NAME}
        </PillButton>
        {sheet}
      </StorePrompt>
    );
  }

  const date = formatReviewDate(review.published_at);
  return (
    <Row data-own-store-review>
      <Top>
        <Thumb alt="" />
        <Info>
          <div className="head">
            <Link href="/reviews" className="name">
              Your review of {STORE_NAME}
            </Link>
            <StatusBadge $status={review.status}>
              {REVIEW_STATUS_LABELS[review.status]}
            </StatusBadge>
          </div>
          <div className="rating">
            <Stars value={review.rating} size="sm" />
            {date && <span>{date}</span>}
          </div>
          {review.title && <p className="title">{review.title}</p>}
          {review.body ? (
            <p className="body">{review.body}</p>
          ) : (
            <BodyText $muted>Rated without a written review.</BodyText>
          )}
          <span className="meta">{review.status_message}</span>
        </Info>
      </Top>
      <Buttons>
        <PillButton
          $variant="outline"
          $size="sm"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-label={`Edit your review of ${STORE_NAME}`}
        >
          <EditOutlinedIcon aria-hidden="true" />
          Edit
        </PillButton>
      </Buttons>
      {sheet}
    </Row>
  );
};

/* Page body ---------------------------------------------------------- */

interface AccountReviewsProps {
  initialTab?: AccountReviewsTab;
  onTabChange?: (tab: AccountReviewsTab) => void;
}

/**
 * `/account/reviews`: "To review" (received items without a review) and
 * "My reviews" (own reviews in any status, with edit and delete), in MUI
 * tabs.
 */
export const AccountReviews = ({
  initialTab = "to-review",
  onTabChange
}: AccountReviewsProps) => {
  const uid = useId();
  const tabId = (name: AccountReviewsTab) => `${uid}-tab-${name}`;
  const panelId = (name: AccountReviewsTab) => `${uid}-panel-${name}`;
  const [tab, setTab] = useState<AccountReviewsTab>(initialTab);
  useEffect(() => setTab(initialTab), [initialTab]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [target, setTarget] = useState<ReviewTarget | null>(null);

  const reviewables = useReviewables();
  const myReviews = useMyReviews();

  const toReview = useMemo(
    () =>
      (reviewables.data?.data || []).filter((item) => !item.existing_review),
    [reviewables.data]
  );
  const loadedMine = useMemo(
    () => (myReviews.data?.pages || []).flatMap((page) => page.data || []),
    [myReviews.data]
  );
  // A store review (no product), if the API lists one here, is shown by
  // StoreReviewRow instead.
  const mine = useMemo(
    () => loadedMine.filter((review) => !!review.product),
    [loadedMine]
  );
  const mineTotal =
    (myReviews.data?.pages?.[myReviews.data.pages.length - 1]?.meta
      ?.total_count ?? loadedMine.length) -
    (loadedMine.length - mine.length);

  const openComposer = (next: ReviewTarget) => {
    setTarget(next);
    setSheetOpen(true);
  };

  const changeTab = (value: string) => {
    const next = value === "mine" ? "mine" : "to-review";
    setTab(next);
    onTabChange?.(next);
  };

  const retry = (refetch: () => unknown) => (
    <PillButton $variant="outline" $size="sm" onClick={() => refetch()}>
      Try again
    </PillButton>
  );

  const renderToReview = () => {
    if (reviewables.isLoading) return <ListSkeleton />;
    if (reviewables.isError) {
      return (
        <Notice action={retry(reviewables.refetch)}>
          <p role="alert">{reviewErrorMessage(reviewables.error, "load")}</p>
        </Notice>
      );
    }
    if (!toReview.length) {
      return (
        <Notice>
          <CheckCircleOutlineIcon aria-hidden="true" />
          <p>
            You&apos;re all caught up. Items show up here once they&apos;ve
            shipped.
          </p>
        </Notice>
      );
    }
    return (
      <List>
        {toReview.map((item) => (
          <ToReviewRow
            key={item.line_item_id}
            item={item}
            onWrite={(row) => openComposer(reviewTargetFromReviewable(row))}
          />
        ))}
      </List>
    );
  };

  const renderMine = () => {
    if (myReviews.isLoading) return <ListSkeleton />;
    if (myReviews.isError && !mine.length) {
      return (
        <Notice action={retry(myReviews.refetch)}>
          <p role="alert">{reviewErrorMessage(myReviews.error, "load")}</p>
        </Notice>
      );
    }
    if (!mine.length) {
      return (
        <Stack>
          <List>
            <StoreReviewRow />
          </List>
          <Notice>
            <p>You haven&apos;t written any product reviews yet.</p>
          </Notice>
        </Stack>
      );
    }
    return (
      <Stack $gap={16}>
        <List>
          <StoreReviewRow />
          {mine.map((review) => (
            <MyReviewRow
              key={review.id}
              review={review}
              onEdit={(row) =>
                openComposer({
                  productId: row.product?.slug || row.product?.id,
                  name: row.product?.name,
                  imageUrl: row.product?.image_url,
                  variantLabel: row.variant_label
                })
              }
            />
          ))}
        </List>
        {myReviews.hasNextPage && (
          <Center>
            <PillButton
              $variant="outline"
              onClick={() => myReviews.fetchNextPage()}
              disabled={myReviews.isFetchingNextPage}
            >
              {myReviews.isFetchingNextPage ? "Loading…" : "Show more"}
            </PillButton>
          </Center>
        )}
      </Stack>
    );
  };

  return (
    <Root>
      <TitleHeading $size={20}>Reviews</TitleHeading>
      <AccountTabs
        value={tab}
        onChange={(_, value: string) => changeTab(value)}
        variant="scrollable"
        scrollButtons={false}
        aria-label="Reviews"
      >
        <Tab
          disableRipple
          value="to-review"
          id={tabId("to-review")}
          aria-controls={panelId("to-review")}
          label={`To review${reviewables.data ? ` (${toReview.length})` : ""}`}
        />
        <Tab
          disableRipple
          value="mine"
          id={tabId("mine")}
          aria-controls={panelId("mine")}
          label={`My reviews${myReviews.data ? ` (${mineTotal})` : ""}`}
        />
      </AccountTabs>
      <div
        role="tabpanel"
        id={panelId(tab)}
        aria-labelledby={tabId(tab)}
        style={{ paddingTop: 8 }}
      >
        {tab === "mine" ? renderMine() : renderToReview()}
      </div>
      <ReviewComposerSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        target={target}
      />
    </Root>
  );
};

export default AccountReviews;
