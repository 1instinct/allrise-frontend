import { GetServerSideProps } from "next";
import { QueryClient } from "react-query";
import { ProductDetails } from "../components";
import { QueryKeys } from "../hooks/queryKeys";
import { fetchProduct, productQueryId } from "../hooks/useProduct";
import {
  fetchProductReviews,
  fetchReviewSummary,
  productReviewsKey,
  reviewSummaryKey
} from "../hooks/useReviews";
import { fetchQuestions, questionsKey } from "../hooks/useQuestions";
import {
  QUESTIONS_PER_PAGE,
  REVIEWS_ENABLED,
  REVIEWS_PER_PAGE
} from "../lib/reviews";
import { dehydrateForProps, seedAnonymousUser, withTimeout } from "../lib/ssr";

interface ProductPageProps {
  /** The product query id (matches the dehydrated cache keys). */
  productSlug: string;
  dehydratedState?: unknown;
  /** From pages/_app.tsx. */
  wholesale?: boolean;
}

/**
 * Prefetches the product, the retail review summary, the first page of
 * retail reviews and the first page of answered questions into a dehydrated
 * React Query cache, so the PDP, its stars, the visible reviews, the
 * Questions tab and the JSON-LD are in the HTML. Every fetch is best-effort:
 * a failure or timeout leaves that query out and the browser fetches it as
 * before. Never throws.
 */
async function prefetchProductPage(productSlug: string): Promise<unknown> {
  const queryClient = new QueryClient();

  // Without a seeded "auth-user" the AuthProvider never renders the PDP (see lib/ssr.ts).
  seedAnonymousUser(queryClient);

  await Promise.all([
    withTimeout((signal) => fetchProduct(productSlug, { signal }))
      .then((product) =>
        queryClient.setQueryData([QueryKeys.PRODUCT, productSlug], product)
      )
      .catch(() => undefined),
    withTimeout((signal) =>
      fetchReviewSummary(productSlug, "retail", { auth: "none", signal })
    )
      .then((summary) =>
        queryClient.setQueryData(
          reviewSummaryKey(productSlug, "retail"),
          summary
        )
      )
      .catch(() => undefined),
    withTimeout((signal) =>
      fetchProductReviews(
        productSlug,
        { scope: "retail", page: 1, per_page: REVIEWS_PER_PAGE },
        { auth: "none", signal }
      )
    )
      .then((firstPage) =>
        queryClient.setQueryData(
          productReviewsKey(productSlug, { scope: "retail" }),
          { pages: [firstPage], pageParams: [1] }
        )
      )
      .catch(() => undefined),
    // First page of answered questions, for the Questions tab (and its count).
    withTimeout((signal) =>
      fetchQuestions(productSlug, 1, { signal, perPage: QUESTIONS_PER_PAGE })
    )
      .then((firstPage) =>
        queryClient.setQueryData(questionsKey(productSlug), {
          pages: [firstPage],
          pageParams: [1]
        })
      )
      .catch(() => undefined)
  ]);

  return dehydrateForProps(queryClient);
}

// With reviews on, the PDP is server-rendered so its rating, reviews and
// JSON-LD are in the HTML for shoppers and crawlers. With reviews off nothing
// is fetched here and the page renders in the browser as before.
export const getServerSideProps: GetServerSideProps<ProductPageProps> = async ({
  params
}) => {
  const productSlug = productQueryId(String(params?.productSlug || ""));
  if (!REVIEWS_ENABLED || !productSlug) return { props: { productSlug } };
  return {
    props: {
      productSlug,
      dehydratedState: await prefetchProductPage(productSlug)
    }
  };
};

export default function ProductPage({
  productSlug,
  wholesale
}: ProductPageProps) {
  return <ProductDetails productSlug={productSlug} wholesale={wholesale} />;
}
