import React from "react";
import styled from "@emotion/styled";
import type { ReviewSummaryPhoto } from "../../types/reviews";
import { focusRing, mq, muted, subtle, titleFont } from "./shared/tokens";

interface ReviewMediaStripProps {
  photos: ReviewSummaryPhoto[];
  /** Total photos in the scope; drives the "+N" tile. */
  totalCount: number;
  productName?: string;
  onOpen: (index: number) => void;
  /** Called by the "+N" tile when every loaded photo is already visible. */
  onShowAll?: () => void;
}

const DESKTOP_TILES = 6;
const MOBILE_TILES = 3;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  ${mq.sm} {
    grid-template-columns: repeat(7, minmax(0, 1fr));
  }
`;

const Tile = styled.button<{ $desktopOnly?: boolean; $mobileOnly?: boolean }>`
  position: relative;
  display: ${(p) => (p.$desktopOnly ? "none" : "flex")};
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 1 / 1;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 8px;
  background: ${subtle};
  font-family: ${titleFont};
  font-size: 14px;
  color: ${muted};
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  ${mq.sm} {
    display: ${(p) => (p.$mobileOnly ? "none" : "flex")};
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s;
  }
  &:hover img {
    transform: scale(1.05);
  }
  ${(p) => focusRing(p)}
`;

/** Latest customer photos; tiles open the lightbox. */
export const ReviewMediaStrip = ({
  photos,
  totalCount,
  productName,
  onOpen,
  onShowAll
}: ReviewMediaStripProps) => {
  if (!photos.length) return null;
  const total = Math.max(totalCount || 0, photos.length);
  const visible = photos.slice(0, DESKTOP_TILES);
  const moreDesktop = total - Math.min(photos.length, DESKTOP_TILES);
  const moreMobile = total - Math.min(photos.length, MOBILE_TILES);

  const openMore = (shown: number) => {
    if (photos.length > shown) onOpen(shown);
    else onShowAll?.();
  };

  return (
    <Grid role="group" aria-label="Customer photos">
      {visible.map((photo, index) => {
        const alt =
          photo.alt ||
          (productName ? `Customer photo of ${productName}` : "Customer photo");
        return (
          <Tile
            key={photo.id}
            type="button"
            $desktopOnly={index >= MOBILE_TILES}
            onClick={() => onOpen(index)}
            aria-label={`${alt} (photo ${index + 1} of ${
              photos.length
            }, opens a larger view)`}
          >
            <img
              src={photo.thumb_url || photo.card_url}
              alt={alt}
              loading="lazy"
            />
          </Tile>
        );
      })}
      {moreMobile > 0 && (
        <Tile
          type="button"
          $mobileOnly
          onClick={() => openMore(MOBILE_TILES)}
          aria-label={`See ${moreMobile} more customer photos`}
        >
          +{moreMobile}
        </Tile>
      )}
      {moreDesktop > 0 && (
        <Tile
          type="button"
          $desktopOnly
          onClick={() => openMore(DESKTOP_TILES)}
          aria-label={`See ${moreDesktop} more customer photos`}
        >
          +{moreDesktop}
        </Tile>
      )}
    </Grid>
  );
};

export default ReviewMediaStrip;
