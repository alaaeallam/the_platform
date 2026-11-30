"use client";

import { createContext, useContext, useEffect, useState } from "react";
import en from "@/messages/en";
import ar from "@/messages/ar";

const DICTS = { en, ar };
const STORAGE_KEY = "berwaz_lang";

const LocaleContext = createContext({
  lang: "en",
  setLang: () => {},
  t: en,
  dir: "ltr",
});

export function LocaleProvider({ children }) {
  const [lang, setLangState] = useState("en");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "en" || stored === "ar") {
        setLangState(stored);
      }
    } catch {
      // localStorage unavailable — keep default 'en'
    }
  }, []);

  const setLang = (next) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore write errors (private browsing, etc.)
    }
  };

  const value = {
    lang,
    setLang,
    t: DICTS[lang],
    dir: lang === "ar" ? "rtl" : "ltr",
  };

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
