export type Language = "en" | "ar";
export const LANGUAGE_COOKIE_NAME = "fm-language";
export const DEFAULT_LANGUAGE: Language = "en";

export function isLanguage(value: string | null | undefined): value is Language {
  return value === "en" || value === "ar";
}
