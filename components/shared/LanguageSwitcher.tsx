"use client";
import { useState, useRef, useEffect } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { type Locale, localeShort, localeNames } from "@/lib/i18n";

export default function LanguageSwitcher({
  variant = "light",
}: {
  variant?: "light" | "dark";
}) {
  const { locale, setLocale, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const dark = variant === "dark";

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 px-2.5 py-2 text-[13px] font-semibold rounded-xl transition-colors ${
          dark
            ? "text-white/90 hover:bg-white/10 border border-white/20"
            : "text-drivo-text hover:bg-drivo-bg-soft border border-drivo-border"
        }`}
        aria-label={t("header.lang", "Language")}
        aria-expanded={open}
      >
        <span>{localeShort[locale]}</span>
        <span className={`text-[10px] ${dark ? "text-white/50" : "text-drivo-text-muted"}`}>▼</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 bg-white rounded-2xl border border-drivo-border-light py-2 min-w-[160px] z-[60]">
          {(Object.keys(localeNames) as Locale[]).map((loc) => (
            <button
              type="button"
              key={loc}
              onClick={() => {
                setLocale(loc);
                setOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center justify-between ${
                locale === loc ? "bg-drivo-green-light text-drivo-green-dark font-semibold" : "text-drivo-text hover:bg-drivo-bg-soft"
              }`}
            >
              <span>{localeNames[loc]}</span>
              {locale === loc && <span className="text-drivo-green">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
