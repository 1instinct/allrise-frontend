import React from "react";
import styled from "@emotion/styled";
import { PillButton, Skeleton } from "./shared/primitives";
import { bodyFont, border, mq, muted } from "./shared/tokens";

/** Shared loading / error / empty states for review and question lists. */

const SkeletonRow = styled.div`
  display: grid;
  gap: 12px;
  padding: 24px 0;
  border-top: 1px solid ${border};
  ${mq.sm} {
    grid-template-columns: 180px minmax(0, 1fr);
    gap: 24px;
  }
`;

const Stack = styled.div`
  display: grid;
  align-content: start;
  gap: 8px;
`;

export const CardSkeleton = () => (
  <SkeletonRow aria-hidden="true">
    <Stack>
      <Skeleton width={96} height={16} />
      <Skeleton width={80} height={12} />
    </Stack>
    <Stack>
      <Skeleton width={96} height={16} />
      <Skeleton width="50%" height={16} />
      <Skeleton width="100%" height={12} />
      <Skeleton width="80%" height={12} />
    </Stack>
  </SkeletonRow>
);

const DashedBox = styled.div`
  display: grid;
  justify-items: center;
  gap: 12px;
  padding: 28px;
  border: 1px dashed ${border};
  border-radius: 12px;
  text-align: center;
  font-family: ${bodyFont};
  font-size: 14px;
  line-height: 1.5;
  color: ${muted};
  p {
    margin: 0;
  }
`;

export const ErrorState = ({
  message,
  onRetry
}: {
  message: string;
  onRetry: () => void;
}) => (
  <DashedBox role="alert">
    <p>{message}</p>
    <PillButton $variant="outline" $size="sm" onClick={onRetry}>
      Try again
    </PillButton>
  </DashedBox>
);

export const EmptyBox = ({ children }: { children: React.ReactNode }) => (
  <DashedBox>{children}</DashedBox>
);

const Center = styled.div`
  display: flex;
  justify-content: center;
`;

/** "Show more …" under a list. */
export const ShowMoreButton = ({
  onClick,
  loading,
  children
}: {
  onClick: () => void;
  loading: boolean;
  children: React.ReactNode;
}) => (
  <Center>
    <PillButton $variant="outline" onClick={onClick} disabled={loading}>
      {loading ? "Loading…" : children}
    </PillButton>
  </Center>
);
