import React from "react";
import styled from "@emotion/styled";
import { bodyFont, fg, muted, subtle } from "../shared/tokens";

interface ProductThumbProps {
  name: string;
  imageUrl?: string | null;
  detail?: React.ReactNode;
  className?: string;
}

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
`;

const Image = styled.img`
  flex-shrink: 0;
  width: 44px;
  height: 54px;
  border-radius: 6px;
  background: ${subtle};
  object-fit: cover;
`;

const Placeholder = styled.span`
  flex-shrink: 0;
  width: 44px;
  height: 54px;
  border-radius: 6px;
  background: radial-gradient(
    circle at 50% 100%,
    ${(p) => p.theme.colors.brand.primary},
    ${(p) => p.theme.colors.brand.secondary}
  );
`;

const Text = styled.div`
  display: grid;
  min-width: 0;
  font-family: ${bodyFont};
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .name {
    font-size: 14px;
    font-weight: 700;
    color: ${fg};
  }
  .detail {
    font-size: 12px;
    color: ${muted};
  }
`;

/** Small product image + name + detail line (variant, order). */
export const ProductThumb = ({
  name,
  imageUrl,
  detail,
  className
}: ProductThumbProps) => (
  <Row className={className}>
    {imageUrl ? (
      <Image src={imageUrl} alt="" />
    ) : (
      <Placeholder aria-hidden="true" />
    )}
    <Text>
      <span className="name">{name}</span>
      {detail && <span className="detail">{detail}</span>}
    </Text>
  </Row>
);

export default ProductThumb;
