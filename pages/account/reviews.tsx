import React from "react";
import { useRouter } from "next/router";
import styled from "@emotion/styled";
import { useAuth } from "../../config/auth";
import { REVIEWS_ENABLED } from "../../lib/reviews";
import {
  AccountReviews,
  AccountReviewsTab
} from "../../components/Reviews/AccountReviews";
import {
  BodyText,
  PillButton
} from "../../components/Reviews/shared/primitives";
import AccountPageLayout from "./AccountPageLayout";

const Main = styled.div`
  flex: 1;
  min-width: 0;
  max-width: 880px;
  margin-left: 24px;
`;

const SignedOut = styled.div`
  display: grid;
  justify-items: center;
  gap: 16px;
  padding: 64px 20px;
  text-align: center;
`;

/** `/account/reviews` (middleware already sends signed-out visitors to login). */
const AccountReviewsPage = () => {
  const router = useRouter();
  const { user } = useAuth();
  const tab: AccountReviewsTab =
    router.query.tab === "mine" ? "mine" : "to-review";

  const setTab = (next: AccountReviewsTab) => {
    router.replace(
      {
        pathname: router.pathname,
        query: next === "mine" ? { tab: "mine" } : {}
      },
      undefined,
      { shallow: true, scroll: false }
    );
  };

  let content: React.ReactNode;
  if (!REVIEWS_ENABLED) {
    content = <BodyText $muted>Reviews aren&apos;t available yet.</BodyText>;
  } else if (!user) {
    content = (
      <SignedOut>
        <BodyText $muted>Please log in to see your reviews.</BodyText>
        <PillButton
          onClick={() =>
            router.push(
              `/login?redirect=${encodeURIComponent("/account/reviews")}`
            )
          }
        >
          Log In
        </PillButton>
      </SignedOut>
    );
  } else {
    content = <AccountReviews initialTab={tab} onTabChange={setTab} />;
  }

  return (
    <AccountPageLayout>
      <Main>{content}</Main>
    </AccountPageLayout>
  );
};

export default AccountReviewsPage;
