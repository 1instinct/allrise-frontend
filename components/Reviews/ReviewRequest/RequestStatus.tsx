import React, { useEffect, useRef } from "react";
import styled from "@emotion/styled";
import {
  Card,
  Eyebrow,
  PillButton,
  PillLink,
  Skeleton,
  SrOnly,
  TitleHeading
} from "../shared/primitives";
import { bodyFont, mq, muted } from "../shared/tokens";

const Column = styled.div<{ $wide?: boolean }>`
  width: 100%;
  max-width: ${(p) => (p.$wide ? 1024 : 576)}px;
  box-sizing: border-box;
  margin: 0 auto;
  padding: 24px 16px 64px;
  font-family: ${bodyFont};
  text-align: left;
  ${mq.sm} {
    padding: 40px 24px 64px;
  }
`;

/** Centered page column for every state of the email review page. */
export const RequestColumn = ({
  children,
  wide = false,
  className
}: {
  children: React.ReactNode;
  wide?: boolean;
  className?: string;
}) => (
  <Column $wide={wide} className={className}>
    {children}
  </Column>
);

export interface StatusAction {
  label: string;
  href?: string;
  onClick?: () => void;
  primary?: boolean;
  disabled?: boolean;
}

interface StatusCardProps {
  eyebrowText?: string;
  title: string;
  children?: React.ReactNode;
  actions?: StatusAction[];
  /** Move focus to the heading on mount (after an in-page change). */
  focusHeading?: boolean;
  /** `alert` for errors, so screen readers announce them. */
  role?: "alert" | "status";
}

const StatusSection = styled(Card)`
  display: grid;
  gap: 20px;
  padding: 32px 20px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  ${mq.sm} {
    padding: 32px;
  }
  .head {
    display: grid;
    gap: 8px;
  }
  .text {
    display: grid;
    gap: 12px;
    max-width: 384px;
    margin: 0 auto;
    font-size: 14px;
    line-height: 1.5;
    color: ${muted};
    p {
      margin: 0;
    }
  }
`;

export const Actions = styled.div`
  display: flex;
  flex-direction: column-reverse;
  gap: 10px;
  ${mq.sm} {
    flex-direction: row;
    justify-content: center;
  }
`;

/**
 * One card for the page's non-composer states: link expired, reviews off,
 * load error, opt-out. Actions are full-width on phones (thumb reach) and
 * sit side by side from 640px up.
 */
export const StatusCard = ({
  eyebrowText,
  title,
  children,
  actions = [],
  focusHeading = false,
  role
}: StatusCardProps) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focusHeading) headingRef.current?.focus();
  }, [focusHeading, title]);

  return (
    <RequestColumn>
      <StatusSection as="section" role={role}>
        <div className="head">
          {eyebrowText && <Eyebrow>{eyebrowText}</Eyebrow>}
          <TitleHeading as="h1" ref={headingRef} tabIndex={-1} $size={20}>
            {title}
          </TitleHeading>
        </div>
        {children && <div className="text">{children}</div>}
        {actions.length > 0 && (
          <Actions>
            {actions.map((action) =>
              action.href ? (
                <PillLink
                  key={action.label}
                  href={action.href}
                  $variant={action.primary ? "primary" : "outline"}
                >
                  {action.label}
                </PillLink>
              ) : (
                <PillButton
                  key={action.label}
                  $variant={action.primary ? "primary" : "outline"}
                  onClick={action.onClick}
                  disabled={action.disabled}
                >
                  {action.label}
                </PillButton>
              )
            )}
          </Actions>
        )}
      </StatusSection>
    </RequestColumn>
  );
};

const SkeletonStack = styled.div<{ $gap: number }>`
  display: grid;
  gap: ${(p) => p.$gap}px;
`;

const SkeletonCard = styled(Card)`
  display: grid;
  gap: 20px;
  padding: 20px;
  .row {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .grow {
    display: grid;
    flex: 1;
    gap: 8px;
  }
  .center {
    display: flex;
    justify-content: center;
  }
  .buttons {
    display: flex;
    gap: 10px;
    > * {
      flex: 1;
    }
  }
`;

/** Placeholder while the review request loads. */
export const RequestSkeleton = () => (
  <RequestColumn>
    <SkeletonStack $gap={24} aria-busy="true">
      <SrOnly role="status">Loading your order…</SrOnly>
      <SkeletonStack $gap={8}>
        <Skeleton width={128} height={12} />
        <Skeleton width={224} height={28} />
        <Skeleton width={96} height={12} />
      </SkeletonStack>
      <SkeletonCard>
        <div className="row">
          <Skeleton width={44} height={54} />
          <div className="grow">
            <Skeleton width={160} height={16} />
            <Skeleton width={96} height={12} />
          </div>
        </div>
        <div className="center">
          <Skeleton width={192} height={24} />
        </div>
        <div className="center">
          <Skeleton width={256} height={48} />
        </div>
        <div className="buttons">
          <Skeleton height={44} radius={12} />
          <Skeleton height={44} radius={12} />
        </div>
      </SkeletonCard>
    </SkeletonStack>
  </RequestColumn>
);
