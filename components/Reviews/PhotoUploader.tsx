import React, { useEffect, useId, useRef, useState } from "react";
import styled from "@emotion/styled";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import CloseIcon from "@mui/icons-material/Close";
import CircularProgress from "@mui/material/CircularProgress";
import {
  looksLikePhoto,
  photoMimeType,
  prepareReviewPhoto
} from "../../lib/reviewPhotos";
import type { ReviewFormLimits, ReviewPhoto } from "../../types/reviews";
import { ErrorText, FieldHint } from "./shared/primitives";
import {
  accentText,
  bodyFont,
  border,
  fg,
  mq,
  muted,
  srOnly,
  subtle
} from "./shared/tokens";

export interface NewReviewPhoto {
  /** Local id for keys and removal. */
  key: string;
  /** Resized JPEG, or the original when the browser can't decode it (HEIC). */
  file: File;
  previewUrl: string | null;
  name: string;
}

interface PhotoUploaderProps {
  /** Photos picked in this session (not uploaded yet). */
  value: NewReviewPhoto[];
  onChange: (photos: NewReviewPhoto[]) => void;
  /** Photos already on the review being edited (minus removed ones). */
  existing?: ReviewPhoto[];
  onRemoveExisting?: (id: ReviewPhoto["id"]) => void;
  limits?: Partial<ReviewFormLimits>;
  productName?: string;
  /** Server error for `photos`, shown under the picker. */
  error?: string;
  /** Lets the composer block submit while photos are still processing. */
  onBusyChange?: (busy: boolean) => void;
}

const DEFAULT_MAX_PHOTOS = 5;
const DEFAULT_MAX_MB = 10;

let photoCounter = 0;
const nextKey = () => {
  photoCounter += 1;
  return `photo-${Date.now().toString(36)}-${photoCounter}`;
};

/** Revokes a preview's object URL. */
export const releasePhoto = (photo: NewReviewPhoto) => {
  if (photo.previewUrl) URL.revokeObjectURL(photo.previewUrl);
};

const Wrapper = styled.div`
  display: grid;
  gap: 12px;
`;

const FileInput = styled.input`
  ${srOnly}
`;

const Dropzone = styled.label<{ $full?: boolean }>`
  display: grid;
  justify-items: center;
  gap: 6px;
  min-height: 112px;
  box-sizing: border-box;
  padding: 20px;
  border: 1.5px dashed ${border};
  border-radius: 12px;
  text-align: center;
  font-family: ${bodyFont};
  font-size: 14px;
  color: ${muted};
  cursor: ${(p) => (p.$full ? "not-allowed" : "pointer")};
  opacity: ${(p) => (p.$full ? 0.6 : 1)};
  transition: border-color 0.2s;
  &:hover {
    border-color: ${(p) => (p.$full ? border(p) : accentText(p))};
  }
  input:focus-visible + & {
    border-color: ${accentText};
    outline: 2px solid ${accentText};
    outline-offset: 2px;
  }
  svg {
    width: 24px;
    height: 24px;
    color: ${accentText};
  }
  .main {
    color: ${fg};
  }
  .hint {
    font-size: 12px;
  }
`;

const Tiles = styled.ul`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
  ${mq.sm} {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
`;

const TileItem = styled.li`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  border-radius: 8px;
  background: ${subtle};
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .name {
    padding: 8px;
    text-align: center;
    font-family: ${bodyFont};
    font-size: 11px;
    line-height: 1.2;
    color: ${muted};
    overflow-wrap: anywhere;
  }
`;

const RemoveButton = styled.button`
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  width: 44px;
  height: 44px;
  margin: 0;
  padding: 6px;
  border: 0;
  background: transparent;
  cursor: pointer;
  .knob {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.65);
    color: #fff;
    transition: background-color 0.2s;
  }
  svg {
    width: 16px;
    height: 16px;
  }
  &:hover .knob {
    background: #000;
  }
  &:focus {
    outline: none;
  }
  &:focus-visible .knob {
    outline: 2px solid ${accentText};
    outline-offset: 1px;
  }
`;

const Tile = ({
  src,
  alt,
  label,
  onRemove,
  removeLabel
}: {
  src: string | null;
  alt: string;
  label?: string;
  onRemove: () => void;
  removeLabel: string;
}) => (
  <TileItem>
    {src ? (
      <img src={src} alt={alt} />
    ) : (
      <span className="name">{label || alt}</span>
    )}
    <RemoveButton type="button" onClick={onRemove} aria-label={removeLabel}>
      <span className="knob">
        <CloseIcon aria-hidden="true" />
      </span>
    </RemoveButton>
  </TileItem>
);

const Status = styled.div`
  display: grid;
  gap: 4px;
`;

/**
 * Camera-roll picker for review photos: `accept="image/*"`, multiple, up to
 * `limits.max_photos` in total. Each photo is resized on the device (≤ 1600 px
 * JPEG) before upload; HEIC files the browser can't decode go up as they are.
 * Validates type and size against the form's `limits`.
 */
export const PhotoUploader = ({
  value,
  onChange,
  existing = [],
  onRemoveExisting,
  limits,
  productName,
  error,
  onBusyChange
}: PhotoUploaderProps) => {
  const inputId = useId();
  const hintId = useId();
  const statusId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const valueRef = useRef(value);
  valueRef.current = value;
  const [busy, setBusy] = useState(0);
  const [problems, setProblems] = useState<string[]>([]);

  const maxPhotos = limits?.max_photos || DEFAULT_MAX_PHOTOS;
  const maxMb = limits?.max_photo_mb || DEFAULT_MAX_MB;
  const allowedTypes = (limits?.photo_types || []).map((t) => t.toLowerCase());
  const total = existing.length + value.length;
  const slotsLeft = Math.max(0, maxPhotos - total - busy);
  const alt = productName
    ? `Customer photo of ${productName}`
    : "Customer photo";

  useEffect(() => {
    onBusyChange?.(busy > 0);
  }, [busy, onBusyChange]);

  // Busy ends with this uploader: a parent that outlives it must not stay
  // stuck on a resize nothing will report the end of.
  const onBusyChangeRef = useRef(onBusyChange);
  onBusyChangeRef.current = onBusyChange;
  useEffect(() => () => onBusyChangeRef.current?.(false), []);

  const addFiles = async (fileList: FileList | null) => {
    const files = Array.from(fileList || []);
    if (inputRef.current) inputRef.current.value = "";
    if (!files.length) return;

    const issues: string[] = [];
    const photos = files.filter((file) => {
      if (looksLikePhoto(file)) return true;
      issues.push(`${file.name} isn't a photo.`);
      return false;
    });
    const accepted = photos.slice(0, slotsLeft);
    if (photos.length > accepted.length) {
      issues.push(
        `You can add up to ${maxPhotos} photos, so ${
          photos.length - accepted.length === 1
            ? "one wasn't"
            : `${photos.length - accepted.length} weren't`
        } added.`
      );
    }
    setProblems(issues);
    if (!accepted.length) return;

    setBusy((count) => count + accepted.length);
    const prepared = await Promise.all(
      accepted.map((file) => prepareReviewPhoto(file))
    );
    setBusy((count) => Math.max(0, count - accepted.length));

    const added: NewReviewPhoto[] = [];
    prepared.forEach((result, index) => {
      const source = accepted[index];
      const type = photoMimeType(result.file);
      const reject = (message: string) => {
        if (result.previewUrl) URL.revokeObjectURL(result.previewUrl);
        issues.push(message);
      };
      if (allowedTypes.length && !allowedTypes.includes(type)) {
        reject(
          `${source.name} isn't a supported photo type. Try a JPEG or PNG.`
        );
        return;
      }
      if (result.file.size > maxMb * 1024 * 1024) {
        reject(`${source.name} is larger than ${maxMb} MB.`);
        return;
      }
      added.push({
        key: nextKey(),
        file: result.file,
        previewUrl: result.previewUrl,
        name: source.name
      });
    });
    setProblems([...issues]);
    if (added.length) onChange([...valueRef.current, ...added]);
  };

  const removeNew = (photo: NewReviewPhoto) => {
    releasePhoto(photo);
    onChange(valueRef.current.filter((item) => item.key !== photo.key));
    inputRef.current?.focus();
  };

  const messages = [...problems, ...(error ? [error] : [])];
  const full = slotsLeft === 0 && busy === 0;

  return (
    <Wrapper>
      <FileInput
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/*"
        multiple
        disabled={full}
        aria-describedby={`${hintId} ${statusId}`}
        onChange={(event) => addFiles(event.target.files)}
      />
      <Dropzone htmlFor={inputId} $full={full}>
        <AddPhotoAlternateOutlinedIcon aria-hidden="true" />
        <span className="main">
          {full
            ? `You've added ${maxPhotos} photos`
            : `Choose up to ${maxPhotos} photos`}
        </span>
        <span id={hintId} className="hint">
          JPEG, PNG or HEIC, up to {maxMb} MB each. Photos of it on, or in
          daylight, help the most.
        </span>
      </Dropzone>

      {(existing.length > 0 || value.length > 0 || busy > 0) && (
        <Tiles aria-label="Your photos">
          {existing.map((photo, index) => (
            <Tile
              key={`existing-${photo.id}`}
              src={photo.thumb_url || photo.card_url}
              alt={photo.alt || alt}
              onRemove={() => onRemoveExisting?.(photo.id)}
              removeLabel={`Remove photo ${index + 1}`}
            />
          ))}
          {value.map((photo, index) => (
            <Tile
              key={photo.key}
              src={photo.previewUrl}
              alt={`New photo: ${photo.name}`}
              label={photo.name}
              onRemove={() => removeNew(photo)}
              removeLabel={`Remove photo ${existing.length + index + 1}`}
            />
          ))}
          {Array.from({ length: busy }, (_, i) => (
            <TileItem key={`busy-${i}`}>
              <CircularProgress size={20} aria-hidden="true" />
            </TileItem>
          ))}
        </Tiles>
      )}

      <Status id={statusId} aria-live="polite">
        {busy > 0 && (
          <FieldHint>
            Preparing {busy === 1 ? "photo" : `${busy} photos`}…
          </FieldHint>
        )}
        {messages.map((message) => (
          <ErrorText key={message} $size="xs">
            {message}
          </ErrorText>
        ))}
      </Status>
    </Wrapper>
  );
};

export default PhotoUploader;
