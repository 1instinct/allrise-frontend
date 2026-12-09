import { keyframes } from "@emotion/react";
import styled from "@emotion/styled";
import { breakpoint, fonts, palette } from "@styles/courtroom";

const focusRing = `outline: 3px solid ${palette.brass}; outline-offset: 2px;`;

export const Page = styled.div`
  background: ${palette.stock};
  color: ${palette.robe};
  font-family: ${fonts.body};
  font-size: 17px;
  line-height: 1.55;
  min-height: 60vh;

  a:focus-visible,
  button:focus-visible,
  input:focus-visible + label,
  input:focus-visible + div {
    ${focusRing}
  }
`;

export const Header = styled.header`
  background: ${palette.baize};
  color: ${palette.stock};
  padding: 56px 24px 48px;
`;

export const HeaderInner = styled.div`
  max-width: 1080px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 48px;
  align-items: center;
  @media (max-width: ${breakpoint}) {
    grid-template-columns: 1fr;
    gap: 28px;
  }
`;

export const Title = styled.h1`
  font-family: ${fonts.display};
  font-weight: 700;
  font-size: clamp(2.4rem, 6vw, 4.2rem);
  line-height: 1.02;
  letter-spacing: -0.02em;
  margin: 0 0 16px;
`;

export const Summary = styled.p`
  font-size: 19px;
  max-width: 52ch;
  margin: 0 0 28px;
`;

const deal = keyframes`
  from { transform: translateY(-28px) rotate(-9deg); opacity: 0; }
  to { transform: translateY(0) rotate(-3deg); opacity: 1; }
`;

export const CardFace = styled.div`
  justify-self: end;
  width: 240px;
  height: 336px;
  border-radius: 14px;
  overflow: hidden;
  display: grid;
  grid-template-rows: 1fr 1fr;
  transform: rotate(-3deg);
  border: 6px solid ${palette.stock};
  box-shadow: 0 18px 30px rgba(0, 0, 0, 0.35);
  animation: ${deal} 500ms ease-out both;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
  @media (max-width: ${breakpoint}) {
    justify-self: start;
    width: 150px;
    height: 210px;
  }
`;

export const CardHalf = styled.div<{ side: "for" | "against" }>`
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${(p) => (p.side === "for" ? palette.baize : palette.oxblood)};
  color: ${palette.stock};
  font-family: ${fonts.display};
  font-weight: 700;
  font-size: ${(p) => (p.side === "for" ? "3.2rem" : "2.3rem")};
  letter-spacing: 0.04em;
  ${(p) =>
    p.side === "for"
      ? `border-bottom: 3px solid ${palette.brass}; outline: 1px solid ${palette.stock}; outline-offset: -1px;`
      : ""}
  @media (max-width: ${breakpoint}) {
    font-size: ${(p) => (p.side === "for" ? "2rem" : "1.45rem")};
  }
`;

export const Figures = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 36px;
  margin-top: 20px;
  font-variant-numeric: tabular-nums;
`;

export const Figure = styled.div`
  dt {
    font-size: 15px;
    opacity: 0.9;
  }
  dd {
    margin: 0;
    font-family: ${fonts.display};
    font-weight: 700;
    font-size: 1.7rem;
    line-height: 1.2;
  }
`;

export const BarTrack = styled.div`
  height: 14px;
  background: rgba(242, 243, 238, 0.22);
  border: 1px solid ${palette.stock};
  margin-top: 8px;
`;

export const BarFill = styled.div<{ pct: number }>`
  height: 100%;
  width: ${(p) => p.pct}%;
  background: ${palette.brass};
`;

export const Body = styled.main`
  max-width: 1080px;
  margin: 0 auto;
  padding: 48px 24px 72px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
  gap: 56px;
  align-items: start;
  @media (max-width: ${breakpoint}) {
    grid-template-columns: 1fr;
    gap: 40px;
    padding-top: 32px;
  }
`;

export const Story = styled.section`
  max-width: 62ch;
  h2 {
    font-family: ${fonts.display};
    font-size: 1.9rem;
    line-height: 1.15;
    margin: 0 0 16px;
  }
  p {
    margin: 0 0 1em;
  }
`;

export const Aside = styled.aside`
  border-top: 4px solid ${palette.robe};
  padding-top: 16px;
  h2 {
    font-family: ${fonts.display};
    font-size: 1.5rem;
    margin: 0 0 8px;
  }
  @media (max-width: ${breakpoint}) {
    order: -1;
  }
`;

export const Tiers = styled.fieldset`
  border: 0;
  margin: 0;
  padding: 0;
  legend {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
`;

export const TierRow = styled.div<{ checked: boolean; disabled: boolean }>`
  position: relative;
  border-bottom: 1px solid rgba(16, 19, 17, 0.35);
  background: ${(p) => (p.checked ? palette.kraft : "transparent")};
  opacity: ${(p) => (p.disabled ? 0.6 : 1)};
  input {
    position: absolute;
    opacity: 0;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    cursor: ${(p) => (p.disabled ? "not-allowed" : "pointer")};
  }
  input:focus-visible + div {
    ${focusRing}
    outline-offset: -3px;
  }
  input:focus-visible + div {
    outline-color: ${palette.robe};
  }
`;

export const TierBody = styled.div`
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) auto;
  gap: 12px;
  padding: 14px 8px;
  pointer-events: none;
`;

export const Radio = styled.span<{ checked: boolean }>`
  width: 18px;
  height: 18px;
  margin-top: 4px;
  border: 2px solid ${palette.robe};
  border-radius: 50%;
  background: ${(p) =>
    p.checked
      ? `radial-gradient(${palette.robe} 0 45%, transparent 50%)`
      : "transparent"};
`;

export const TierTitle = styled.span`
  display: block;
  font-family: ${fonts.display};
  font-weight: 700;
  font-size: 1.15rem;
  line-height: 1.25;
`;

export const TierMeta = styled.span`
  display: block;
  font-size: 15px;
`;

export const TierPrice = styled.span`
  text-align: right;
  font-variant-numeric: tabular-nums;
  font-family: ${fonts.display};
  font-weight: 700;
  font-size: 1.25rem;
  small {
    display: block;
    font-family: ${fonts.body};
    font-weight: 400;
    font-size: 15px;
  }
`;

export const FinePrint = styled.div`
  margin-top: 24px;
  font-size: 15px;
  line-height: 1.5;
  p {
    margin: 0 0 0.7em;
  }
  h3 {
    font-family: ${fonts.display};
    font-size: 1.1rem;
    margin: 0 0 8px;
  }
  a {
    color: ${palette.robe};
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

export const Ack = styled.label`
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin: 16px 0;
  font-size: 15px;
  cursor: pointer;
  input {
    width: 20px;
    height: 20px;
    margin: 2px 0 0;
    accent-color: ${palette.baize};
    flex: none;
  }
`;

export const PledgeButton = styled.button`
  width: 100%;
  min-height: 52px;
  border: 2px solid ${palette.robe};
  background: ${palette.brass};
  color: ${palette.robe};
  font-family: ${fonts.display};
  font-weight: 700;
  font-size: 1.2rem;
  cursor: pointer;
  &:disabled {
    background: transparent;
    color: ${palette.robe};
    border-style: dashed;
    cursor: not-allowed;
  }
`;

export const Alert = styled.div`
  margin-top: 14px;
  padding: 10px 12px;
  border-left: 5px solid ${palette.oxblood};
  background: #fff;
  color: ${palette.robe};
  font-size: 15px;
  a {
    color: ${palette.oxblood};
    font-weight: 600;
  }
`;

export const Notice = styled.div`
  max-width: 560px;
  margin: 0 auto;
  padding: 80px 24px;
  text-align: center;
  h1 {
    font-family: ${fonts.display};
    font-size: 2.2rem;
    margin: 0 0 12px;
  }
  a {
    color: ${palette.oxblood};
  }
`;
