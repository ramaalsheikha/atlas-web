import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { en } from "@/lib/translations/en";
import { ar } from "@/lib/translations/ar";

export type Lang = "en" | "ar";
export type TranslationKey = keyof typeof en;

const dicts = { en, ar } satisfies Record<Lang, Record<TranslationKey, string>>;

const STORAGE_KEY = "atlas_lang";

export const ARABIC_ENABLED = false;

function getStoredLang(): Lang {
  if (!ARABIC_ENABLED) return "en";
  try {
    return localStorage.getItem(STORAGE_KEY) === "ar" ? "ar" : "en";
  } catch {
    return "en";
  }
}

function applyLang(lang: Lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    return;
  }
}

interface I18nContextValue {
  lang: Lang;
  dir: "ltr" | "rtl";
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangRaw] = useState<Lang>(getStoredLang);
  const setLangState = useCallback((next: Lang) => {
    setLangRaw(ARABIC_ENABLED ? next : "en");
  }, []);

  useEffect(() => {
    applyLang(lang);
  }, [lang]);

  const t = useCallback((key: TranslationKey) => dicts[lang][key] ?? en[key], [lang]);

  const value = useMemo<I18nContextValue>(
    () => ({ lang, dir: lang === "ar" ? "rtl" : "ltr", setLang: setLangState, t }),
    [lang, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}

const STATUS_KEYS: Record<string, TranslationKey> = {
  draft: "status_draft",
  submitted: "status_submitted",
  under_review: "status_under_review",
  approved: "status_approved",
  rejected: "status_rejected",
  disbursed: "status_disbursed",
  pending: "status_pending",
  active: "status_active",
  "closing soon": "status_closing_soon",
  verified: "status_verified",
  closed: "status_closed",
};

export function statusLabel(t: (key: TranslationKey) => string, status: string): string {
  const key = STATUS_KEYS[status.toLowerCase()];
  return key ? t(key) : status.replace(/_/g, " ");
}
