import React, { useEffect, useId, useState } from "react";
import styled from "@emotion/styled";
import Dialog from "@mui/material/Dialog";
import RadioGroup from "@mui/material/RadioGroup";
import Radio from "@mui/material/Radio";
import FormControlLabel from "@mui/material/FormControlLabel";
import { REPORT_REASONS, reviewErrorMessage } from "../../lib/reviews";
import { useReportReview } from "../../hooks/useReviews";
import type { ReportReason } from "../../types/reviews";
import {
  BodyText,
  ErrorText,
  FieldLabel,
  PillButton,
  TextArea,
  TitleHeading
} from "./shared/primitives";
import {
  accentText,
  bodyFont,
  eyebrowCss,
  fg,
  mq,
  strongBorder,
  surface
} from "./shared/tokens";

interface ReportReviewDialogProps {
  reviewId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReported: () => void;
}

const DETAILS_MAX = 1000;

const Form = styled.form`
  display: grid;
  gap: 20px;
  padding: 24px;
  background: ${surface};
  color: ${fg};
`;

const Header = styled.div`
  display: grid;
  gap: 6px;
`;

const Fieldset = styled.fieldset`
  display: grid;
  gap: 4px;
  margin: 0;
  padding: 0;
  border: 0;
  legend {
    ${(p) => eyebrowCss(p)}
    margin-bottom: 8px;
    color: ${fg};
  }
  .MuiFormControlLabel-root {
    min-height: 44px;
    margin: 0;
  }
  .MuiFormControlLabel-label {
    font-family: ${bodyFont};
    font-size: 14px;
    color: ${fg};
  }
  .MuiRadio-root {
    color: ${strongBorder};
  }
  .MuiRadio-root.Mui-checked {
    color: ${accentText};
  }
  .MuiRadio-root.Mui-focusVisible {
    outline: 2px solid ${accentText};
    outline-offset: -4px;
  }
`;

const Field = styled.div`
  display: grid;
  gap: 4px;
`;

const Footer = styled.div`
  display: flex;
  flex-direction: column-reverse;
  gap: 8px;
  ${mq.sm} {
    flex-direction: row;
    justify-content: flex-end;
  }
`;

/** Reason picker + optional details for `POST /reports` (review target). */
export const ReportReviewDialog = ({
  reviewId,
  open,
  onOpenChange,
  onReported
}: ReportReviewDialogProps) => {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descriptionId = `${uid}-description`;
  const [reason, setReason] = useState<ReportReason | "">("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState<string | null>(null);
  const report = useReportReview();

  useEffect(() => {
    if (!open) return;
    setReason("");
    setDetails("");
    setError(null);
  }, [open]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!reason) {
      setError("Choose a reason.");
      return;
    }
    setError(null);
    try {
      await report.mutateAsync({ reviewId, reason, details });
      onReported();
      onOpenChange(false);
    } catch (err) {
      setError(reviewErrorMessage(err, "report"));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => onOpenChange(false)}
      maxWidth="xs"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      PaperProps={{
        "aria-modal": true,
        sx: { borderRadius: "12px", margin: 2, width: "calc(100% - 32px)" }
      }}
    >
      <Form onSubmit={submit} noValidate>
        <Header>
          <TitleHeading id={titleId} $size={16}>
            Report this review
          </TitleHeading>
          <BodyText $muted id={descriptionId}>
            Tell us what&apos;s wrong. Our team reviews every report.
          </BodyText>
        </Header>

        <Fieldset>
          <legend id={`${uid}-reason`}>Reason</legend>
          <RadioGroup
            name={`${uid}-reason`}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value as ReportReason);
              setError(null);
            }}
            aria-labelledby={`${uid}-reason`}
            aria-required
          >
            {REPORT_REASONS.map((item) => (
              <FormControlLabel
                key={item.value}
                value={item.value}
                control={<Radio size="small" />}
                label={item.label}
              />
            ))}
          </RadioGroup>
        </Fieldset>

        <Field>
          <FieldLabel htmlFor={`${uid}-details`}>Details (optional)</FieldLabel>
          <TextArea
            id={`${uid}-details`}
            value={details}
            maxLength={DETAILS_MAX}
            rows={3}
            onChange={(event) => setDetails(event.target.value)}
          />
        </Field>

        <div aria-live="assertive">
          {error && <ErrorText role="alert">{error}</ErrorText>}
        </div>

        <Footer>
          <PillButton $variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </PillButton>
          <PillButton type="submit" disabled={report.isLoading}>
            {report.isLoading ? "Sending…" : "Send report"}
          </PillButton>
        </Footer>
      </Form>
    </Dialog>
  );
};

export default ReportReviewDialog;
