import styled from "@emotion/styled";
import { breakpoint, fonts, palette } from "@styles/courtroom";

export const Page = styled.div`
  background: ${palette.stock};
  color: ${palette.robe};
  font-family: ${fonts.body};
  font-size: 18px;
  line-height: 1.55;
  a:focus-visible,
  button:focus-visible {
    outline: 3px solid ${palette.brass};
    outline-offset: 2px;
  }
`;

export const Wrap = styled.div`
  max-width: 1080px;
  margin: 0 auto;
  padding: 0 24px;
`;

export const HeroBand = styled.section`
  background: ${palette.baize};
  color: ${palette.stock};
  padding: 72px 0 64px;
`;

export const HeroGrid = styled(Wrap)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 48px;
  align-items: center;
  @media (max-width: ${breakpoint}) {
    grid-template-columns: 1fr;
    gap: 28px;
  }
`;

export const H1 = styled.h1`
  font-family: ${fonts.display};
  font-weight: 700;
  font-size: clamp(2.6rem, 7vw, 4.8rem);
  line-height: 1;
  letter-spacing: -0.02em;
  margin: 0 0 20px;
`;

export const H2 = styled.h2`
  font-family: ${fonts.display};
  font-weight: 700;
  font-size: clamp(1.7rem, 4vw, 2.4rem);
  line-height: 1.1;
  margin: 0 0 16px;
`;

export const Prose = styled.div`
  max-width: 58ch;
  p {
    margin: 0 0 1em;
  }
`;

export const Button = styled.a<{ tone?: "brass" | "ink" }>`
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  padding: 12px 24px;
  background: ${(p) => (p.tone === "ink" ? palette.robe : palette.brass)};
  color: ${(p) => (p.tone === "ink" ? palette.stock : palette.robe)};
  border: 2px solid ${(p) => (p.tone === "ink" ? palette.robe : palette.brass)};
  font-family: ${fonts.display};
  font-weight: 700;
  font-size: 1.15rem;
  text-decoration: none;
`;

export const Section = styled.section`
  padding: 56px 0;
  border-bottom: 1px solid rgba(16, 19, 17, 0.25);
`;

export const FeatureList = styled.ul`
  list-style: none;
  margin: 24px 0 0;
  padding: 0;
  max-width: 760px;
  li {
    display: grid;
    grid-template-columns: minmax(0, 220px) minmax(0, 1fr);
    gap: 8px 32px;
    padding: 16px 0;
    border-top: 1px solid rgba(16, 19, 17, 0.35);
  }
  strong {
    font-family: ${fonts.display};
    font-size: 1.2rem;
  }
  @media (max-width: ${breakpoint}) {
    li {
      grid-template-columns: 1fr;
    }
  }
`;

export const Teaser = styled.section`
  background: ${palette.baize};
  color: ${palette.stock};
  padding: 48px 0;
`;

export const Band = styled.section`
  background: ${palette.kraft};
  padding: 48px 0;
`;
