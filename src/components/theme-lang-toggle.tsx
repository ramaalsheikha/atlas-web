import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { ARABIC_ENABLED, useI18n } from "@/lib/i18n";

const BASE =
  "inline-flex items-center justify-center gap-1 rounded-lg border transition-colors text-xs font-medium";

const TONES = {
  light: "border-border text-muted-foreground hover:text-foreground hover:bg-muted",
  dark: "border-white/15 text-white/70 hover:text-white hover:bg-white/10",
} as const;

type Tone = keyof typeof TONES;

export function ThemeToggle({ tone = "light" }: { tone?: Tone }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={t("toggle_theme")}
      className={`${BASE} ${TONES[tone]} p-2`}
    >
      {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
    </button>
  );
}

export function LangToggle({ tone = "light" }: { tone?: Tone }) {
  const { lang, setLang, t } = useI18n();
  if (!ARABIC_ENABLED) return null;
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      aria-label={t("toggle_lang")}
      className={`${BASE} ${TONES[tone]} px-2.5 py-1.5`}
    >
      <span className={lang === "en" ? "font-bold" : "opacity-60"}>EN</span>
      <span className="opacity-40">|</span>
      <span className={`font-display ${lang === "ar" ? "font-bold" : "opacity-60"}`}>ع</span>
    </button>
  );
}
