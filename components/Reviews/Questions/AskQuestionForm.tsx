import React, { useId, useState } from "react";
import { useRouter } from "next/router";
import styled from "@emotion/styled";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CircularProgress from "@mui/material/CircularProgress";
import {
  QUESTION_MAX_LENGTH,
  QUESTION_MIN_LENGTH,
  reviewErrorMessage,
  reviewFieldErrors
} from "../../../lib/reviews";
import { useReviewUserId } from "../../../hooks/useReviews";
import { useAskQuestion } from "../../../hooks/useQuestions";
import {
  BodyText,
  ErrorText,
  FieldHint,
  FieldLabel,
  PillButton,
  PillLink,
  TextArea
} from "../shared/primitives";
import {
  bodyFont,
  border,
  danger,
  fg,
  muted,
  success,
  surface,
  titleFont
} from "../shared/tokens";

const DEFAULT_THANKS = "Thanks! We'll email you when it's answered.";

interface AskQuestionFormProps {
  productId: string | number;
  productName?: string;
  className?: string;
}

const Card = styled.section`
  display: grid;
  align-content: start;
  gap: 12px;
  padding: 20px;
  border: 1px solid ${border};
  border-radius: 16px;
  background: ${surface};
  > a,
  > button {
    justify-self: start;
  }
`;

const Heading = styled.h3`
  margin: 0;
  font-family: ${titleFont};
  font-size: 12px;
  font-weight: normal;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: ${fg};
`;

const Thanks = styled.p`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0;
  font-family: ${bodyFont};
  font-size: 14px;
  color: ${fg};
  svg {
    flex-shrink: 0;
    width: 16px;
    height: 16px;
    margin-top: 2px;
    color: ${success};
  }
`;

const Form = styled.form`
  display: grid;
  gap: 12px;
  > button {
    justify-self: start;
  }
`;

const Field = styled.div`
  display: grid;
  gap: 6px;
`;

const LabelRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
`;

const Count = styled.span<{ $over?: boolean }>`
  font-family: ${bodyFont};
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: ${(p) => (p.$over ? danger(p) : muted(p))};
`;

/**
 * "Ask a question" on the PDP's Questions tab. Signed-in only; signed-out
 * shoppers get a "Sign in to ask" link that comes back to the tab. The
 * question stays private until staff answer it, and the asker gets an email.
 */
export const AskQuestionForm = ({
  productId,
  productName,
  className
}: AskQuestionFormProps) => {
  const uid = useId();
  const router = useRouter();
  const userId = useReviewUserId();
  const ask = useAskQuestion(productId);
  const [body, setBody] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [thanks, setThanks] = useState<string | null>(null);

  const headingId = `${uid}-heading`;
  const fieldId = `${uid}-body`;
  const hintId = `${uid}-hint`;
  const errorId = `${uid}-error`;
  const counterId = `${uid}-counter`;

  const heading = <Heading id={headingId}>Ask a question</Heading>;

  if (!userId) {
    const returnTo = `${(router.asPath || "/").split("#")[0]}#questions`;
    return (
      <Card aria-labelledby={headingId} className={className}>
        {heading}
        <BodyText $muted>
          Wondering about {productName || "this item"}? Our team answers
          questions here.
        </BodyText>
        <PillLink
          $variant="outline"
          href={`/login?redirect=${encodeURIComponent(returnTo)}`}
        >
          Sign in to ask
        </PillLink>
      </Card>
    );
  }

  if (thanks) {
    return (
      <Card aria-labelledby={headingId} className={className}>
        {heading}
        <Thanks role="status">
          <CheckCircleOutlineIcon aria-hidden="true" />
          {thanks}
        </Thanks>
        <PillButton $variant="ghost" onClick={() => setThanks(null)}>
          Ask another question
        </PillButton>
      </Card>
    );
  }

  const length = body.trim().length;
  const tooShort = length < QUESTION_MIN_LENGTH;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (tooShort) {
      setFieldError(`Please write at least ${QUESTION_MIN_LENGTH} characters.`);
      document.getElementById(fieldId)?.focus();
      return;
    }
    setFieldError(null);
    try {
      const response = await ask.mutateAsync({ body });
      setBody("");
      setThanks(response?.message || DEFAULT_THANKS);
    } catch (error) {
      const fields = reviewFieldErrors(error);
      if (fields.body) {
        setFieldError(fields.body);
        document.getElementById(fieldId)?.focus();
      } else {
        setFormError(reviewErrorMessage(error, "ask"));
      }
    }
  };

  return (
    <Card aria-labelledby={headingId} className={className}>
      {heading}
      <Form noValidate onSubmit={submit}>
        <Field>
          <LabelRow>
            <FieldLabel htmlFor={fieldId}>Your question</FieldLabel>
            <Count id={counterId} $over={body.length >= QUESTION_MAX_LENGTH}>
              {body.length} / {QUESTION_MAX_LENGTH}
            </Count>
          </LabelRow>
          <TextArea
            id={fieldId}
            value={body}
            rows={4}
            maxLength={QUESTION_MAX_LENGTH}
            placeholder="e.g. Is the fabric see-through?"
            aria-invalid={!!fieldError || undefined}
            aria-describedby={[hintId, counterId, fieldError ? errorId : ""]
              .filter(Boolean)
              .join(" ")}
            onChange={(event) => {
              setBody(event.target.value);
              if (fieldError) setFieldError(null);
            }}
          />
          <FieldHint id={hintId}>
            {QUESTION_MIN_LENGTH}–{QUESTION_MAX_LENGTH} characters. We&apos;ll
            email you when it&apos;s answered.
          </FieldHint>
          {fieldError && (
            <ErrorText id={errorId} $size="xs">
              {fieldError}
            </ErrorText>
          )}
        </Field>
        <div aria-live="assertive">
          {formError && <ErrorText role="alert">{formError}</ErrorText>}
        </div>
        <PillButton type="submit" disabled={ask.isLoading}>
          {ask.isLoading ? (
            <>
              <CircularProgress size={16} color="inherit" aria-hidden="true" />
              Sending…
            </>
          ) : (
            "Ask question"
          )}
        </PillButton>
      </Form>
    </Card>
  );
};

export default AskQuestionForm;
