import styled from "@emotion/styled";
import { border, eyebrowCss, fg, star, surface } from "../shared/tokens";

/**
 * Layout shared by the product and store review composers: a header with
 * the title, step bars and product, a scrolling body (in a sheet) and a
 * pinned footer with the step's buttons.
 */

export const ComposerRoot = styled.div<{ $sheet?: boolean }>`
  display: flex;
  flex-direction: column;
  background: ${surface};
  color: ${fg};
  &:focus {
    outline: none;
  }
  ${(p) =>
    p.$sheet
      ? "flex: 1 1 auto; min-height: 0;"
      : `border: 1px solid ${border(
          p
        )}; border-radius: 16px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);`}
`;

export const ComposerHeader = styled.div<{ $sheet?: boolean }>`
  display: grid;
  gap: 12px;
  padding: 20px 20px 16px;
  ${(p) => (p.$sheet ? "padding-right: 56px;" : "")}
  border-bottom: 1px solid ${border};
`;

/** The small uppercase title ("Write a review"); names the sheet dialog. */
export const ComposerTitle = styled.h2`
  ${(p) => eyebrowCss(p)}
`;

export const StepBars = styled.div<{ $count: number }>`
  display: grid;
  grid-template-columns: repeat(${(p) => p.$count}, minmax(0, 1fr));
  gap: 4px;
`;

export const StepBar = styled.span<{ $active?: boolean }>`
  height: 3px;
  border-radius: 999px;
  background: ${(p) => (p.$active ? star(p) : border(p))};
  transition: background-color 0.2s;
`;

export const ComposerBody = styled.div<{ $sheet?: boolean }>`
  display: grid;
  align-content: start;
  gap: 20px;
  padding: 24px 20px;
  ${(p) =>
    p.$sheet
      ? "flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain;"
      : ""}
`;

/** The step heading that takes focus on every step change. */
export const StepHeading = styled.h3<{ $center?: boolean }>`
  margin: 0;
  font-family: ${(p) => p.theme.typography.titleSM.fontFamily};
  font-size: 18px;
  font-weight: normal;
  line-height: 1.3;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${fg};
  ${(p) => (p.$center ? "text-align: center;" : "")}
  &:focus {
    outline: none;
  }
`;

export const ComposerFooter = styled.div`
  display: grid;
  gap: 8px;
  padding: 12px 20px 20px;
  border-top: 1px solid ${border};
`;

export const FooterButtons = styled.div`
  display: flex;
  gap: 10px;
`;

export const Centered = styled.div`
  display: grid;
  justify-items: center;
  gap: 16px;
  padding: 24px 0;
  text-align: center;
`;
