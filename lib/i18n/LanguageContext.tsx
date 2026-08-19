"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { type Locale, getTranslation, formatMessage } from "./index";

type Translate = (
  key: string,
  varsOrFallback?: string | Record<string, string | number>
) => string;

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translate;
}

const LanguageContext = createContext<LanguageContextType>({
  locale: "sk",
  setLocale: () => {},
  t: (key) => key,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("sk");

  useEffect(() => {
    const saved = localStorage.getItem("drivo-language") as Locale | null;
    if (saved && ["sk", "en", "de", "uk"].includes(saved)) {
      setLocaleState(saved);
      document.documentElement.lang = saved;
    } else {
      setLocaleState("sk");
      document.documentElement.lang = "sk";
      localStorage.setItem("drivo-language", "sk");
    }
  }, []);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem("drivo-language", newLocale);
    document.documentElement.lang = newLocale;
  }, []);

  const t = useCallback<Translate>(
    (key, varsOrFallback) => {
      if (varsOrFallback && typeof varsOrFallback === "object") {
        return formatMessage(getTranslation(locale, key), varsOrFallback);
      }
      return getTranslation(locale, key, varsOrFallback);
    },
    [locale]
  );

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export { LanguageContext };
