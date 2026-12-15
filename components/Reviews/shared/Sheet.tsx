import React, { useEffect, useId, useState } from "react";
import styled from "@emotion/styled";
import Drawer from "@mui/material/Drawer";
import CloseIcon from "@mui/icons-material/Close";
import { fg, focusRing, srOnly, subtle, surface } from "./tokens";
import { SrOnly } from "./primitives";

const DESKTOP_QUERY = "(min-width: 768px)";

/** True from 768px up; false during SSR. */
export const useIsDesktop = () => {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const media = window.matchMedia(DESKTOP_QUERY);
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);
  return desktop;
};

const CloseButton = styled.button`
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: ${fg};
  cursor: pointer;
  &:hover {
    background: ${subtle};
  }
  svg {
    width: 20px;
    height: 20px;
  }
  ${(p) => focusRing(p)}
`;

const Description = styled.p`
  ${srOnly}
`;

export interface SheetRenderProps {
  /** Put this id on the visible title so the dialog is named by it. */
  titleId: string;
}

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Screen reader description of the sheet. */
  description: string;
  children: (props: SheetRenderProps) => React.ReactNode;
}

/**
 * The composer's sheet: an MUI `Drawer` from the right from 768px up and a
 * bottom sheet on phones. The Drawer's modal traps focus and closes on
 * Escape; the paper is a named `role="dialog"` with `aria-modal`. Its
 * content moves focus to its step heading itself.
 */
export const Sheet = ({
  open,
  onOpenChange,
  description,
  children
}: SheetProps) => {
  const desktop = useIsDesktop();
  const uid = useId();
  const titleId = `${uid}-title`;
  const descriptionId = `${uid}-description`;

  return (
    <Drawer
      anchor={desktop ? "right" : "bottom"}
      open={open}
      onClose={() => onOpenChange(false)}
      PaperProps={{
        role: "dialog",
        "aria-modal": true,
        "aria-labelledby": titleId,
        "aria-describedby": descriptionId,
        sx: desktop
          ? { width: "100%", maxWidth: 448, overflow: "hidden" }
          : {
              maxHeight: "92vh",
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              overflow: "hidden"
            }
      }}
    >
      <SheetPaper>
        <Description id={descriptionId}>{description}</Description>
        {children({ titleId })}
        <CloseButton type="button" onClick={() => onOpenChange(false)}>
          <CloseIcon aria-hidden="true" />
          <SrOnly>Close</SrOnly>
        </CloseButton>
      </SheetPaper>
    </Drawer>
  );
};

const SheetPaper = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
  max-height: inherit;
  background: ${surface};
  color: ${fg};
`;

export default Sheet;
