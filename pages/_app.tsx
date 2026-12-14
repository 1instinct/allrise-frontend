import React, { useEffect, useState } from "react";
import type { AppProps /*, AppContext */ } from "next/app";
import { Hydrate, QueryClient, QueryClientProvider } from "react-query";
import { ReactQueryDevtools } from "react-query/devtools";
import { AuthProvider } from "../config/auth";
import { MainMenu, Header, ComingSoon } from "../components";
import { useRouter } from "next/router";
import Head from "next/head";
import * as tracking from "../config/tracking";
import { captureUtmParams } from "../hooks/useUtmParams";
import { useWholesaleMode } from "../hooks/useWholesaleMode";
import { Toaster } from "../components/shared/Toaster";

// Styles
import { ThemeProvider } from "@emotion/react";
import {
  ThemeProvider as MuiThemeProvider,
  THEME_ID
} from "@mui/material/styles";
import { theme } from "../styles/theme";
import { muiTheme } from "../styles/muiTheme";
import { GlobalStyles } from "../styles/global-styles";
import "swiper/swiper-bundle.min.css";
import "../styles/fonts.css";
import "../public/fonts/black-tie/black-tie.css";
import "swiper/swiper.scss";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import "../components/Terms/ElectronicSignaturesModal.css";
import "../components/Terms/FinancialPrivacyModal.css";
import "./app.css";

import { AppWrapper } from "./_app.styles";

// Rendered inside AuthProvider so it can read the signed-in user: wholesale
// accounts (the `is_wholesale` account attribute) get wholesale mode.
const PageWithMode = ({ Component, pageProps }: AppProps) => {
  const wholesale = useWholesaleMode();
  return <Component {...pageProps} wholesale={wholesale} />;
};

export default function MyApp(appProps: AppProps) {
  const { pageProps } = appProps;
  const [queryClient] = useState(() => new QueryClient());
  const router = useRouter();
  const isMaint = process.env.NEXT_PUBLIC_IS_MAINT_MODE || "false";

  useEffect(() => {
    console.log("MAINT? ", isMaint);
    const jssStyles = document.querySelector("#jss-server-side");
    if (jssStyles) {
      jssStyles.parentElement?.removeChild(jssStyles);
    }
    captureUtmParams();
  }, []);

  useEffect(() => {
    const handleRouteChange = (url: string) => {
      tracking.trackPageview(url);
    };

    router.events.on("routeChangeComplete", handleRouteChange);

    return () => {
      router.events.off("routeChangeComplete", handleRouteChange);
    };
  }, [router.events]);

  const renderContent = (theme: any) => {
    const darkMode = theme.isDarkMode ? theme.isDarkMode : false;

    if (isMaint && isMaint === "true") {
      return <ComingSoon />;
    }

    return (
      <AppWrapper>
        {/* <Header darkMode={darkMode} /> */}
        <MainMenu
          showMenuHeader
          onMenuItemClick={(key: string) => router.push(key)}
          customBurgerIcon={<i className="btb bt-bars" />}
          pcMenuItemClassName={"pc-menu-item"}
          pcWrapClassName={"pc-menu-wrap"}
          outterContainerId={"outter-container"}
          pageWrapId={"page-wrap"}
          animationType={"slide"}
          right={false}
        />
        <PageWithMode {...appProps} />
      </AppWrapper>
    );
  };

  // Hydrate wraps AuthProvider so SSR pages can seed the "auth-user" query
  // (pages/[productSlug].tsx) before AuthProvider decides to render. The MUI
  // theme is scoped with THEME_ID so it doesn't replace the Emotion theme.
  return (
    <QueryClientProvider client={queryClient}>
      <Hydrate state={pageProps.dehydratedState}>
        <AuthProvider>
          <ThemeProvider theme={theme}>
            <MuiThemeProvider theme={{ [THEME_ID]: muiTheme }}>
              <GlobalStyles theme={theme} />
              <Head>
                <title>{process.env.NEXT_PUBLIC_PAGE_TITLE}</title>
                <meta
                  name="viewport"
                  content="width=device-width, initial-scale=1.0, maximum-scale=1, user-scalable=0, minimal-ui"
                />
              </Head>
              {renderContent(theme)}
              <Toaster />
            </MuiThemeProvider>
          </ThemeProvider>
        </AuthProvider>
      </Hydrate>
      {/* <ReactQueryDevtools initialIsOpen={false} /> */}
    </QueryClientProvider>
  );
}
