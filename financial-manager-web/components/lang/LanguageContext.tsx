"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { LANGUAGE_COOKIE_NAME, type Language } from "@/lib/language";

type LanguageContextValue = {
  language: Language;
  isArabic: boolean;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

type LanguageProviderProps = {
  initialLanguage: Language;
  children: React.ReactNode;
};

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

function persistLanguage(language: Language) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.documentElement.dataset.lang = language;
  document.cookie = `${LANGUAGE_COOKIE_NAME}=${language}; path=/; max-age=${COOKIE_MAX_AGE}`;
}

export function LanguageProvider({ initialLanguage, children }: LanguageProviderProps) {
  const [languageState, setLanguageState] = useState<Language>(initialLanguage);

  useEffect(() => {
    persistLanguage(languageState);
  }, [languageState]);

  useEffect(() => {
    // ensure SSR attributes are correct on hydration
    persistLanguage(initialLanguage);
  }, [initialLanguage]);

  const setLanguage = (language: Language) => {
    setLanguageState(language);
    persistLanguage(language);
  };

  const toggleLanguage = () => {
    setLanguage(languageState === "ar" ? "en" : "ar");
  };

  const value = useMemo<LanguageContextValue>(
    () => ({
      language: languageState,
      isArabic: languageState === "ar",
      setLanguage,
      toggleLanguage,
    }),
    [languageState]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
