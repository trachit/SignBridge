import type { SignLanguage } from "../types/api";

const STORAGE_KEY = "signbridge.signLanguage";

export const signLanguageConfig = {
  ASL: {
    label: "American Sign Language",
    shortLabel: "ASL",
    outputLanguage: "English",
    locale: "en",
  },
  JSL: {
    label: "Japanese Sign Language",
    shortLabel: "JSL",
    outputLanguage: "Japanese",
    locale: "ja",
  },
} as const;

export function readSignLanguage(): SignLanguage {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "JSL" ? "JSL" : "ASL";
  } catch {
    return "ASL";
  }
}

export function saveSignLanguage(language: SignLanguage): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Preference persistence is optional when storage is unavailable.
  }
}
