/**
 * Locale infrastructure. Türkçe ships first; adding a language means:
 *  1. add its code here,
 *  2. add a dictionary file in ./dictionaries,
 *  3. pass the user's locale into AI prompts (already threaded through `locale`).
 * Marketing copy lives in /src/content/<locale>.ts for the same reason.
 */
export const locales = ["tr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "tr";

/** Locales whose UI is complete. Others are wired but hidden from pickers. */
export const enabledLocales: Locale[] = ["tr"];

export const localeNames: Record<Locale, string> = {
  tr: "Türkçe",
  en: "English",
};

/** What the AI should write in, per locale. */
export const aiLanguage: Record<Locale, string> = {
  tr: "Türkçe (Türkiye). Para birimi Türk lirası (₺), tarih biçimi GG.AA.YYYY.",
  en: "English. Use the user's currency if known, otherwise USD.",
};

export function isLocale(value: string | null | undefined): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}
