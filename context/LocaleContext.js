"use client";

import { createContext, useContext } from "react";
import en from "@/messages/en";

// The Berwaz store is English-only. The Arabic dictionary (messages/ar.js)
// is kept in the repo in case a second language is added later.
const value = {
  lang: "en",
  setLang: () => {},
  t: en,
  dir: "ltr",
};

const LocaleContext = createContext(value);

export function LocaleProvider({ children }) {
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}
