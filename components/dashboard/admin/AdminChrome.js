"use client";

import { useEffect, useMemo, useState } from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { LocaleProvider, useLocale } from "@/context/LocaleContext";
import RtlCache from "@/components/storefront/RtlCache";
import { createBerwazTheme, berwazColors } from "@/components/storefront/theme";

function ChromeInner({ children }) {
  const { dir } = useLocale();
  const theme = useMemo(() => createBerwazTheme(dir), [dir]);
  // The admin is private and data-driven (Redux store shared between the
  // sidebar and pages), so render it on the client only — avoids hydration
  // mismatches when the store fills before a page hydrates.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <RtlCache dir={dir}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div
          dir={dir}
          style={{
            minHeight: "100vh",
            background: berwazColors.bg,
            color: berwazColors.ink,
          }}
        >
          {mounted ? children : null}
        </div>
      </ThemeProvider>
    </RtlCache>
  );
}

export default function AdminChrome({ children }) {
  return (
    <LocaleProvider>
      <ChromeInner>{children}</ChromeInner>
    </LocaleProvider>
  );
}
