import React, { useId } from "react";
import styled from "@emotion/styled";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import CloseIcon from "@mui/icons-material/Close";
import { REVIEW_SORT_OPTIONS } from "../../lib/reviews";
import type { ReviewSort, StarRating } from "../../types/reviews";
import {
  bodyFont,
  border,
  fg,
  focusRing,
  muted,
  strongBorder,
  surface
} from "./shared/tokens";

const Chip = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  margin: 0;
  padding: 4px 12px;
  border: 1px solid ${border};
  border-radius: 999px;
  background: ${surface};
  font-family: ${bodyFont};
  font-size: 14px;
  color: ${fg};
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s, color 0.2s;
  &:hover {
    border-color: ${strongBorder};
  }
  &[aria-pressed="true"],
  &[data-active="true"] {
    border-color: ${fg};
    background: ${fg};
    color: ${surface};
  }
  svg {
    width: 14px;
    height: 14px;
  }
  ${(p) => focusRing(p)}
`;

interface FilterChipProps {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

const FilterChip = ({ pressed, onClick, children }: FilterChipProps) => (
  <Chip type="button" aria-pressed={pressed} onClick={onClick}>
    {children}
  </Chip>
);

const Bar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`;

const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const SortWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  .sort-label {
    font-family: ${bodyFont};
    font-size: 14px;
    color: ${muted};
  }
`;

const SortSelect = styled(Select)`
  width: 180px;
  border-radius: 999px;
  font-family: ${bodyFont};
  font-size: 13px;
  color: ${fg};
  background: ${surface};
  .MuiSelect-select {
    padding-top: 8px;
    padding-bottom: 8px;
    min-height: 0;
  }
  .MuiOutlinedInput-notchedOutline {
    border-color: ${border};
  }
  .MuiSvgIcon-root {
    color: ${muted};
  }
`;

interface ReviewsToolbarProps {
  /** Off for store reviews, which have no photos. Default true. */
  showPhotosFilter?: boolean;
  withPhotos?: boolean;
  onWithPhotos?: (value: boolean) => void;
  written: boolean;
  onWritten: (value: boolean) => void;
  /** Only shown on wholesale PDPs. */
  showWholesaleFilter?: boolean;
  wholesaleOnly?: boolean;
  onWholesaleOnly?: (value: boolean) => void;
  rating: StarRating | null;
  onClearRating: () => void;
  sort: ReviewSort;
  onSort: (sort: ReviewSort) => void;
}

export const ReviewsToolbar = ({
  showPhotosFilter = true,
  withPhotos = false,
  onWithPhotos,
  written,
  onWritten,
  showWholesaleFilter = false,
  wholesaleOnly = false,
  onWholesaleOnly,
  rating,
  onClearRating,
  sort,
  onSort
}: ReviewsToolbarProps) => {
  const uid = useId();
  const sortLabelId = `${uid}-sort-label`;
  const sortTriggerId = `${uid}-sort`;

  return (
    <Bar>
      <Chips role="group" aria-label="Filter reviews">
        {showPhotosFilter && (
          <FilterChip
            pressed={withPhotos}
            onClick={() => onWithPhotos?.(!withPhotos)}
          >
            With photos
          </FilterChip>
        )}
        <FilterChip pressed={written} onClick={() => onWritten(!written)}>
          Written only
        </FilterChip>
        {showWholesaleFilter && (
          <FilterChip
            pressed={wholesaleOnly}
            onClick={() => onWholesaleOnly?.(!wholesaleOnly)}
          >
            Wholesale only
          </FilterChip>
        )}
        {rating && (
          <Chip
            type="button"
            data-active="true"
            onClick={onClearRating}
            aria-label={`Showing ${rating}-star reviews only. Clear star filter`}
          >
            {rating}★ only
            <CloseIcon aria-hidden="true" />
          </Chip>
        )}
      </Chips>

      <SortWrap>
        <span id={sortLabelId} className="sort-label">
          Sort
        </span>
        <SortSelect
          size="small"
          value={sort}
          labelId={sortLabelId}
          SelectDisplayProps={
            { id: sortTriggerId } as React.HTMLAttributes<HTMLDivElement>
          }
          onChange={(event) => onSort(event.target.value as ReviewSort)}
        >
          {REVIEW_SORT_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </SortSelect>
      </SortWrap>
    </Bar>
  );
};

export default ReviewsToolbar;
