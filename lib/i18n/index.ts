import sk from "./translations/sk";
import en from "./translations/en";
import de from "./translations/de";
import uk from "./translations/uk";
import { sitePack } from "./site-pack";
import { uiPack } from "./ui-pack";

export type Locale = "sk" | "en" | "de" | "uk";

export const locales: Locale[] = ["sk", "en", "de", "uk"];

export const localeNames: Record<Locale, string> = {
  sk: "Slovenčina",
  en: "English",
  de: "Deutsch",
  uk: "Українська",
};

export const localeShort: Record<Locale, string> = {
  sk: "SK",
  en: "EN",
  de: "DE",
  uk: "UK",
};

const translations: Record<Locale, Record<string, string>> = {
  sk: { ...sk, ...sitePack.sk, ...uiPack.sk },
  en: { ...en, ...sitePack.en, ...uiPack.en },
  de: { ...de, ...sitePack.de, ...uiPack.de },
  uk: { ...uk, ...sitePack.uk, ...uiPack.uk },
};

export function formatMessage(
  str: string,
  vars?: Record<string, string | number>
): string {
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (_, k) =>
    vars[k] != null ? String(vars[k]) : `{${k}}`
  );
}

export function getTranslation(
  locale: Locale,
  key: string,
  fallback?: string
): string {
  return translations[locale]?.[key] || translations.sk?.[key] || fallback || key;
}

export default translations;
