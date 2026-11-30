"use client";

import { useMemo } from "react";
import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { prefixer } from "stylis";
import rtlPlugin from "stylis-plugin-rtl";

export default function RtlCache({ dir, children }) {
  const cache = useMemo(() => {
    if (dir === "rtl") {
      return createCache({
        key: "muirtl",
        stylisPlugins: [prefixer, rtlPlugin],
      });
    }
    return createCache({ key: "mui" });
  }, [dir]);

  return <CacheProvider value={cache}>{children}</CacheProvider>;
}
