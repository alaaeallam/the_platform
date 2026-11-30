"use client";

import { useMemo } from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { LocaleProvider, useLocale } from "@/context/LocaleContext";
import RtlCache from "@/components/storefront/RtlCache";
import { createBerwazTheme, berwazColors } from "@/components/storefront/theme";

function ChromeInner({ children }) {
  const { dir } = useLocale();
  const theme = useMemo(() => createBerwazTheme(dir), [dir]);

  return (
    <RtlCache dir={dir}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div
          dir={dir}
          style={{
            minHeight: "100vh",
            background: berwazColors.bg,
          }}
        >
          {children}
        </div>
      </ThemeProvider>
    </RtlCache>
  );
}

export default function CustomerChrome({ children }) {
  return (
    <LocaleProvider>
      <ChromeInner>{children}</ChromeInner>
    </LocaleProvider>
  );
}
