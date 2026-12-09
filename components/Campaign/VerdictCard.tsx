import React from "react";
import { CardFace, CardHalf } from "./Campaign.styles";

/** Decorative card split into the two verdicts. Hidden from assistive tech. */
export const VerdictCard = () => (
  <CardFace aria-hidden="true" data-testid="verdict-card">
    <CardHalf side="for">FOR</CardHalf>
    <CardHalf side="against">AGAINST</CardHalf>
  </CardFace>
);
