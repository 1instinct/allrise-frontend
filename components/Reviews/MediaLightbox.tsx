import React, { useEffect, useId, useState } from "react";
import styled from "@emotion/styled";
import Dialog from "@mui/material/Dialog";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CloseIcon from "@mui/icons-material/Close";
import type { ReviewPhoto } from "../../types/reviews";
import { SrOnly, TitleHeading } from "./shared/primitives";
import {
  fg,
  focusRing,
  mq,
  muted,
  subtle,
  surface,
  titleFont
} from "./shared/tokens";

export interface LightboxState {
  photos: ReviewPhoto[];
  index: number;
  /** Used for alt text fallbacks. */
  title?: string;
}

interface MediaLightboxProps {
  state: LightboxState | null;
  onClose: () => void;
  productName?: string;
}

const photoAlt = (photo: ReviewPhoto, productName?: string) =>
  photo.alt ||
  (productName ? `Customer photo of ${productName}` : "Customer photo");

const Body = styled.div`
  position: relative;
  display: grid;
  gap: 12px;
  padding: 16px;
  background: ${surface};
  color: ${fg};
  ${mq.sm} {
    padding: 24px;
  }
`;

const Stage = styled.div`
  position: relative;
`;

const Frame = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: min(70vh, 640px);
  overflow: hidden;
  border-radius: 8px;
  background: ${subtle};
  img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
`;

const IconButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: ${surface};
  color: ${fg};
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
  svg {
    width: 22px;
    height: 22px;
  }
  ${(p) => focusRing(p)}
`;

const NavButton = styled(IconButton)<{ $side: "left" | "right" }>`
  position: absolute;
  top: 50%;
  ${(p) => p.$side}: 8px;
  transform: translateY(-50%);
`;

const CloseButton = styled(IconButton)`
  position: absolute;
  top: 8px;
  right: 8px;
  box-shadow: none;
  background: transparent;
  &:hover {
    background: ${subtle};
  }
`;

const Counter = styled.p`
  margin: 0;
  text-align: center;
  font-family: ${titleFont};
  font-size: 12px;
  color: ${muted};
  font-variant-numeric: tabular-nums;
`;

/**
 * Full-size customer photos in an MUI Dialog (focus trapped, Escape
 * closes). Left / Right move between photos and are kept from reaching the
 * PDP's own arrow-key product navigation.
 */
export const MediaLightbox = ({
  state,
  onClose,
  productName
}: MediaLightboxProps) => {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descriptionId = `${uid}-description`;
  const [current, setCurrent] = useState(0);
  const photos = state?.photos || [];
  const count = photos.length;

  useEffect(() => {
    if (state) setCurrent(state.index);
  }, [state]);

  const step = (delta: number) =>
    setCurrent((index) => (count ? (index + delta + count) % count : 0));

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    // Keep the product page's window-level arrow navigation from firing.
    event.stopPropagation();
    if (event.defaultPrevented || count < 2) return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  };

  const photo = photos[Math.min(current, Math.max(count - 1, 0))];

  return (
    <Dialog
      open={!!state}
      onClose={onClose}
      onKeyDown={handleKeyDown}
      maxWidth="md"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      PaperProps={{
        "aria-modal": true,
        sx: { margin: 2, width: "calc(100% - 32px)", maxHeight: "92vh" }
      }}
    >
      <Body>
        <TitleHeading id={titleId} $size={16} style={{ paddingRight: 48 }}>
          Customer photos
        </TitleHeading>
        <SrOnly id={descriptionId}>
          Use the arrow keys or the previous and next buttons to browse.
        </SrOnly>
        {photo && (
          <Stage
            role="region"
            aria-roledescription="carousel"
            aria-label="Customer photos"
          >
            <Frame
              role="group"
              aria-roledescription="slide"
              aria-label={`${current + 1} of ${count}`}
            >
              <img
                key={`${photo.id}-${current}`}
                src={photo.full_url || photo.card_url}
                alt={photoAlt(photo, productName)}
              />
            </Frame>
            {count > 1 && (
              <>
                <NavButton type="button" $side="left" onClick={() => step(-1)}>
                  <ChevronLeftIcon aria-hidden="true" />
                  <SrOnly>Previous photo</SrOnly>
                </NavButton>
                <NavButton type="button" $side="right" onClick={() => step(1)}>
                  <ChevronRightIcon aria-hidden="true" />
                  <SrOnly>Next photo</SrOnly>
                </NavButton>
              </>
            )}
          </Stage>
        )}
        {count > 1 && (
          <Counter aria-live="polite">
            {current + 1} / {count}
          </Counter>
        )}
        <CloseButton type="button" onClick={onClose}>
          <CloseIcon aria-hidden="true" />
          <SrOnly>Close</SrOnly>
        </CloseButton>
      </Body>
    </Dialog>
  );
};

export default MediaLightbox;
