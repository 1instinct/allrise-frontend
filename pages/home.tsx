import { GetStaticProps } from "next";
import { Home } from "../components";
import { isLanding } from "../components/Home";
import { fetchHomepage } from "../hooks/useHomepage/useHomepage";

// Only the opt-in landing page (NEXT_PUBLIC_LANDING_PAGE) loads its sections
// on the server. Other modes keep fetching in the browser as before.
export const getStaticProps: GetStaticProps = async () => {
  if (!isLanding) return { props: {} };
  try {
    return {
      props: { initialHomepage: await fetchHomepage() },
      revalidate: 60
    };
  } catch {
    return { props: { initialHomepage: null }, revalidate: 30 };
  }
};

export default Home;
