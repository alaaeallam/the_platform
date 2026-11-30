"use client";

import { Suspense, useMemo } from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { LocaleProvider, useLocale } from "@/context/LocaleContext";
import RtlCache from "./RtlCache";
import { createBerwazTheme, berwazColors } from "./theme";
import Header from "./Header";
import Footer from "./Footer";
import CartHydrator from "./CartHydrator";

function ChromeInner({ children }) {
  const { dir, lang } = useLocale();
  const theme = useMemo(() => createBerwazTheme(dir), [dir]);

  return (
    <RtlCache dir={dir}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div
          dir={dir}
          lang={lang}
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            background: berwazColors.bg,
            color: berwazColors.ink,
            fontFamily: theme.typography.fontFamily,
          }}
        >
          <CartHydrator />
          <Suspense fallback={null}>
            <Header />
          </Suspense>
          <main style={{ flex: "1 1 auto" }}>{children}</main>
          <Footer />
        </div>
      </ThemeProvider>
    </RtlCache>
  );
}

export default function StorefrontChrome({ children }) {
  return (
    <LocaleProvider>
      <ChromeInner>{children}</ChromeInner>
    </LocaleProvider>
  );
}
