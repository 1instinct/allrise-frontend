import React, { useId } from "react";
import styled from "@emotion/styled";
import { SCALE_LABELS } from "../../../lib/reviews";
import type {
  AttributeRatings,
  ReviewFormLimits,
  ReviewQuestion
} from "../../../types/reviews";
import { RatingInput } from "../shared/RatingInput";
import {
  ErrorText,
  FieldHint,
  FieldLabel,
  SrOnly,
  TextArea,
  TextInput
} from "../shared/primitives";
import { bodyFont, danger, eyebrowCss, fg, muted } from "../shared/tokens";
import { BipolarInput } from "./BipolarInput";
import type { ComposerFieldErrors, ComposerText } from "./types";

interface StepDetailsProps {
  questions: ReviewQuestion[];
  attributeRatings: AttributeRatings;
  onAttribute: (key: string, value: number) => void;
  text: ComposerText;
  onText: (field: keyof ComposerText, value: string) => void;
  limits: Pick<ReviewFormLimits, "title_max" | "body_max">;
  errors: ComposerFieldErrors;
  /** Neutral prompt for the review text; defaults to the product one. */
  bodyPlaceholder?: string;
}

const DISPLAY_NAME_MAX = 60;

const Stack = styled.div`
  display: grid;
  gap: 24px;
`;

const Question = styled.div`
  display: grid;
  gap: 8px;
  .q-label {
    ${(p) => eyebrowCss(p)}
    letter-spacing: 0.15em;
    color: ${fg};
  }
`;

const Field = styled.div`
  display: grid;
  gap: 4px;
`;

const LabelRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
`;

const CountText = styled.span<{ $over?: boolean }>`
  font-family: ${bodyFont};
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: ${(p) => (p.$over ? danger(p) : muted(p))};
`;

const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? (
    <ErrorText id={id} $size="xs">
      {message}
    </ErrorText>
  ) : null;

/** Visible counter near the limit, plus a screen reader hint every 50 characters. */
const Counter = ({
  length,
  max,
  showFrom
}: {
  length: number;
  max: number;
  showFrom: number;
}) => {
  if (length < showFrom) return null;
  const left = max - length;
  const spoken =
    left <= 0
      ? "Character limit reached"
      : `About ${Math.ceil(left / 50) * 50} characters left`;
  return (
    <>
      <CountText aria-hidden="true" $over={left <= 0}>
        {length.toLocaleString("en-US")} / {max.toLocaleString("en-US")}
      </CountText>
      <SrOnly aria-live="polite">{spoken}</SrOnly>
    </>
  );
};

/**
 * Step 2, all optional: the product's questions (scale = stars, bipolar =
 * five-step segments), title, review text and display name. Prompts stay
 * neutral; never ask for a positive review.
 */
export const StepDetails = ({
  questions,
  attributeRatings,
  onAttribute,
  text,
  onText,
  limits,
  errors,
  bodyPlaceholder = "How's the fit, fabric, color in person?"
}: StepDetailsProps) => {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const describe = (...ids: Array<string | false | undefined>) =>
    ids.filter(Boolean).join(" ") || undefined;

  return (
    <Stack>
      {questions.map((question) => {
        const labelId = id(`q-${question.key}`);
        const value = attributeRatings[question.key];
        return (
          <Question key={question.key}>
            <span id={labelId} className="q-label">
              {question.kind === "bipolar"
                ? `How's the ${question.label.toLowerCase()}?`
                : question.label}
            </span>
            {question.kind === "bipolar" ? (
              <BipolarInput
                question={question}
                value={value}
                onChange={(next) => onAttribute(question.key, next)}
                labelId={labelId}
              />
            ) : (
              <RatingInput
                value={value}
                onChange={(next) => onAttribute(question.key, next)}
                labels={SCALE_LABELS}
                size="sm"
                aria-labelledby={labelId}
              />
            )}
          </Question>
        );
      })}
      {errors.attribute_ratings && (
        <FieldError
          id={id("attributes-error")}
          message={errors.attribute_ratings}
        />
      )}

      <Field>
        <LabelRow>
          <FieldLabel htmlFor={id("title")}>Title</FieldLabel>
          <Counter
            length={text.title.length}
            max={limits.title_max}
            showFrom={Math.floor(limits.title_max * 0.8)}
          />
        </LabelRow>
        <TextInput
          id={id("title")}
          value={text.title}
          maxLength={limits.title_max}
          placeholder="Sum it up in a few words"
          autoComplete="off"
          aria-invalid={!!errors.title || undefined}
          aria-describedby={describe(errors.title && id("title-error"))}
          onChange={(event) => onText("title", event.target.value)}
        />
        <FieldError id={id("title-error")} message={errors.title} />
      </Field>

      <Field>
        <LabelRow>
          <FieldLabel htmlFor={id("body")}>Your review</FieldLabel>
          <Counter
            length={text.body.length}
            max={limits.body_max}
            showFrom={Math.max(0, limits.body_max - 500)}
          />
        </LabelRow>
        <TextArea
          id={id("body")}
          value={text.body}
          maxLength={limits.body_max}
          rows={5}
          placeholder={bodyPlaceholder}
          aria-invalid={!!errors.body || undefined}
          aria-describedby={describe(errors.body && id("body-error"))}
          onChange={(event) => onText("body", event.target.value)}
        />
        <FieldError id={id("body-error")} message={errors.body} />
      </Field>

      <Field>
        <FieldLabel htmlFor={id("name")}>Shown as</FieldLabel>
        <TextInput
          id={id("name")}
          value={text.displayName}
          maxLength={DISPLAY_NAME_MAX}
          autoComplete="nickname"
          aria-invalid={!!errors.display_name || undefined}
          aria-describedby={describe(
            id("name-hint"),
            errors.display_name && id("name-error")
          )}
          onChange={(event) => onText("displayName", event.target.value)}
        />
        <FieldHint id={id("name-hint")}>
          The name next to your review.
        </FieldHint>
        <FieldError id={id("name-error")} message={errors.display_name} />
      </Field>
    </Stack>
  );
};

export default StepDetails;
