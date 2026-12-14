import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import SwiperCore, { Navigation, Autoplay } from "swiper/core";
import Rating from "@material-ui/lab/Rating";
import {
  Container,
  TestimonialCard,
  Avatar,
  Initials,
  TestimonialText,
  CustomerName,
  SwiperWrapper
} from "./Testimonials.styles";

SwiperCore.use([Navigation, Autoplay]);

export interface Testimonial {
  name: string;
  rating: number;
  text: string;
  /**
   * Image URL. `undefined` (CMS rows) falls back to a generated avatar;
   * `null` draws local initials instead (store reviews: no third-party
   * request carrying a customer's name).
   */
  avatar?: string | null;
}

/** Where the rows come from: the CMS section settings (default) or store reviews. */
export type TestimonialsSource = "cms" | "store_reviews";

export interface TestimonialsProps {
  /** CMS rows; ignored when `source` is `"store_reviews"`. */
  testimonials?: Testimonial[];
  title?: string | null;
  content?: string;
  displayStyle?: "carousel" | "grid";
  source?: TestimonialsSource;
  /** How many store reviews to show (store_reviews only). Default 9. */
  limit?: number;
}

interface TestimonialsViewProps {
  testimonials: Testimonial[];
  title?: string | null;
  content?: string;
  displayStyle?: "carousel" | "grid";
  /** Shown under the cards (store reviews: the selection note and link). */
  footer?: React.ReactNode;
}

const DEFAULT_AVATAR = "https://ui-avatars.com/api/?size=80&background=random";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

const Card = ({ testimonial }: { testimonial: Testimonial }) => (
  <TestimonialCard>
    {testimonial.avatar === null ? (
      <Initials aria-hidden="true">{initials(testimonial.name)}</Initials>
    ) : (
      <Avatar
        src={
          testimonial.avatar ||
          `${DEFAULT_AVATAR}&name=${encodeURIComponent(testimonial.name)}`
        }
        alt={testimonial.name}
      />
    )}
    <Rating
      value={testimonial.rating}
      readOnly
      size="small"
      aria-label={`${testimonial.rating} out of 5 stars`}
    />
    <TestimonialText>&quot;{testimonial.text}&quot;</TestimonialText>
    <CustomerName>{testimonial.name}</CustomerName>
  </TestimonialCard>
);

/** The testimonials markup: a Swiper carousel or a grid of cards. */
export const TestimonialsView = ({
  testimonials,
  title,
  content,
  displayStyle = "carousel",
  footer
}: TestimonialsViewProps) => {
  if (displayStyle === "carousel") {
    return (
      <Container>
        {title && <h2>{title}</h2>}
        {content && <div dangerouslySetInnerHTML={{ __html: content }} />}

        <SwiperWrapper>
          <Swiper
            loop={true}
            spaceBetween={30}
            slidesPerView={1}
            autoplay={{ delay: 5000 }}
            navigation
            breakpoints={{
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 }
            }}
          >
            {testimonials.map((testimonial, index) => (
              <SwiperSlide key={index}>
                <Card testimonial={testimonial} />
              </SwiperSlide>
            ))}
          </Swiper>
        </SwiperWrapper>
        {footer}
      </Container>
    );
  }

  // Grid layout
  return (
    <Container>
      {title && <h2>{title}</h2>}
      {content && <div dangerouslySetInnerHTML={{ __html: content }} />}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "20px",
          marginTop: "40px"
        }}
      >
        {testimonials.map((testimonial, index) => (
          <Card key={index} testimonial={testimonial} />
        ))}
      </div>
      {footer}
    </Container>
  );
};

export default TestimonialsView;
