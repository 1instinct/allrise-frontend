import React, { useMemo } from "react";
import styled from "@emotion/styled";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import type { UseInfiniteQueryResult } from "react-query";
import {
  formatReviewDate,
  pluralize,
  questionAnchorId
} from "../../../lib/reviews";
import type {
  ProductAnswer,
  ProductQuestion,
  ProductQuestionsResponse
} from "../../../types/reviews";
import {
  CardSkeleton,
  EmptyBox,
  ErrorState,
  ShowMoreButton
} from "../ReviewStates";
import { Badge, SrOnly } from "../shared/primitives";
import {
  accentText,
  bodyFont,
  border,
  fg,
  focusRing,
  muted,
  star,
  success
} from "../shared/tokens";

const AnswerItem = styled.li<{ $official?: boolean }>`
  display: grid;
  gap: 6px;
  padding: 4px 0 4px 14px;
  border-left: 2px solid ${(p) => (p.$official ? accentText(p) : border(p))};
  font-family: ${bodyFont};
  .badges {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .verified {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: ${success};
    svg {
      width: 14px;
      height: 14px;
    }
  }
  .body {
    margin: 0;
    font-size: 14px;
    line-height: 1.6;
    white-space: pre-line;
    overflow-wrap: anywhere;
    color: ${fg};
  }
  .meta {
    margin: 0;
    font-size: 12px;
    color: ${muted};
  }
`;

const Answer = ({ answer }: { answer: ProductAnswer }) => {
  const date = formatReviewDate(answer.answered_at);
  return (
    <AnswerItem $official={answer.official}>
      {(answer.official || answer.verified_buyer) && (
        <div className="badges">
          {answer.official && <Badge>Official answer</Badge>}
          {answer.verified_buyer && (
            <span className="verified">
              <VerifiedOutlinedIcon aria-hidden="true" />
              Verified buyer
            </span>
          )}
        </div>
      )}
      <p className="body">{answer.body}</p>
      <p className="meta">
        {answer.display_name}
        {date && (
          <>
            {" · "}
            <time dateTime={answer.answered_at}>{date}</time>
          </>
        )}
      </p>
    </AnswerItem>
  );
};

const QuestionLi = styled.li`
  display: grid;
  gap: 12px;
  padding: 24px 0;
  border-top: 1px solid ${border};
  scroll-margin-top: 96px;
  font-family: ${bodyFont};
  ${(p) => focusRing(p)}
  .head {
    display: grid;
    gap: 4px;
  }
  h3 {
    margin: 0;
    font-family: ${bodyFont};
    font-size: 16px;
    font-weight: 700;
    color: ${fg};
    overflow-wrap: anywhere;
  }
  .meta {
    margin: 0;
    font-size: 12px;
    color: ${muted};
  }
`;

const PlainList = styled.ul<{ $gap?: number }>`
  display: grid;
  gap: ${(p) => p.$gap ?? 0}px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const QuestionItem = ({ question }: { question: ProductQuestion }) => {
  const date = formatReviewDate(question.asked_at);
  const headingId = `${questionAnchorId(question.id)}-text`;
  return (
    <QuestionLi
      id={questionAnchorId(question.id)}
      tabIndex={-1}
      aria-labelledby={headingId}
    >
      <div className="head">
        <h3 id={headingId}>
          <SrOnly>Question: </SrOnly>
          {question.body}
        </h3>
        <p className="meta">
          Asked by {question.display_name}
          {date && (
            <>
              {" · "}
              <time dateTime={question.asked_at}>{date}</time>
            </>
          )}
        </p>
      </div>
      <PlainList
        $gap={12}
        aria-label={pluralize(question.answers.length, "answer")}
      >
        {question.answers.map((answer) => (
          <Answer key={answer.id} answer={answer} />
        ))}
      </PlainList>
    </QuestionLi>
  );
};

const Stack = styled.div`
  display: grid;
  gap: 24px;
`;

const EmptyIcon = styled(HelpOutlineIcon)`
  width: 28px;
  height: 28px;
  color: ${star};
`;

interface QuestionsListProps {
  query: UseInfiniteQueryResult<ProductQuestionsResponse, unknown>;
}

/**
 * Answered questions, newest answer first, each at `#question-<id>` (the
 * answer email links there). Official answers carry an "Official answer"
 * badge, buyers' answers "Verified buyer".
 */
export const QuestionsList = ({ query }: QuestionsListProps) => {
  const questions = useMemo(
    () => (query.data?.pages || []).flatMap((page) => page.data || []),
    [query.data]
  );

  if (query.isError && !query.data) {
    return (
      <ErrorState
        message="We couldn't load the questions right now."
        onRetry={() => query.refetch()}
      />
    );
  }
  if (!query.data) {
    return (
      <div>
        {[0, 1].map((i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }
  if (!questions.length) {
    return (
      <EmptyBox>
        <EmptyIcon aria-hidden="true" />
        <p>No answered questions yet.</p>
      </EmptyBox>
    );
  }
  return (
    <Stack>
      <PlainList aria-label="Questions and answers">
        {questions.map((question) => (
          <QuestionItem key={question.id} question={question} />
        ))}
      </PlainList>
      {query.hasNextPage && (
        <ShowMoreButton
          onClick={() => query.fetchNextPage()}
          loading={query.isFetchingNextPage}
        >
          Show more questions
        </ShowMoreButton>
      )}
    </Stack>
  );
};

export default QuestionsList;
