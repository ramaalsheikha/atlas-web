import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X } from "lucide-react";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { ThemeToggle, LangToggle } from "@/components/theme-lang-toggle";

export function SummitMark({ size = 16, stroke = "#FFFFFF" }: { size?: number; stroke?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6,16 L8.4,14 L10.4,14.8 L12.4,11.6 L14.4,12.4 L16.4,9.2 L18,8"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="8" r="1.6" fill="#C9A24B" />
    </svg>
  );
}

export function Wordmark({ tone = "light" }: { tone?: "light" | "dark" }) {
  const onInk = tone === "dark";
  return (
    <span className="flex items-center gap-2.5">
      <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${onInk ? "bg-white/10" : "bg-ink dark:bg-white/10"}`}>
        <SummitMark />
      </span>
      <span className={`font-display font-bold text-lg tracking-tight ${onInk ? "text-white" : "text-ink dark:text-white"}`}>
        ATLAS<span className="text-gold">.</span>
      </span>
    </span>
  );
}

export { Reveal } from "@/components/pipeline";

const NAV_LINKS: Array<{ href: string; label: TranslationKey; hash: boolean }> = [
  { href: "/#product", label: "mk_nav_product", hash: true },
  { href: "/#solutions", label: "mk_nav_solutions", hash: true },
  { href: "/banks", label: "mk_nav_banks", hash: false },
  { href: "/government", label: "mk_nav_government", hash: false },
  { href: "/funding-institutions", label: "mk_nav_funding", hash: false },
];

function MarketingNav() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const { t } = useI18n();

  useEffect(() => {
    setOpen(false);
  }, [location]);

  return (
    <header className="sticky top-0 z-50 bg-white/85 dark:bg-ink/85 backdrop-blur border-b border-border">
      <nav aria-label="Main" className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" aria-label="Atlas home">
          <Wordmark />
        </Link>

        <div className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map(link =>
            link.hash ? (
              <a
                key={link.label}
                href={link.href}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {t(link.label)}
              </a>
            ) : (
              <Link
                key={link.label}
                href={link.href}
                className={`text-sm transition-colors ${
                  location === link.href ? "text-foreground font-medium" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t(link.label)}
              </Link>
            ),
          )}
        </div>

        <div className="hidden lg:flex items-center gap-2">
          <LangToggle />
          <ThemeToggle />
          <Link
            href="/login"
            className="text-sm font-medium px-4 py-2 rounded-lg text-foreground hover-elevate active-elevate-2 border border-transparent hover:border-border transition-colors"
          >
            {t("mk_login")}
          </Link>
          <Link
            href="/register/sme"
            className="text-sm font-semibold px-4 py-2 rounded-lg bg-gold text-ink hover:bg-amber-300 transition-colors"
          >
            {t("mk_get_started")}
          </Link>
        </div>

        <div className="lg:hidden flex items-center gap-2">
          <LangToggle />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
            aria-label={open ? t("mk_menu_close") : t("mk_menu_open")}
            className="p-2 rounded-lg text-foreground hover-elevate"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="lg:hidden border-t border-border bg-white dark:bg-ink px-6 py-4 space-y-1">
          {NAV_LINKS.map(link =>
            link.hash ? (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm text-foreground hover-elevate"
              >
                {t(link.label)}
              </a>
            ) : (
              <Link
                key={link.label}
                href={link.href}
                className="block px-3 py-2.5 rounded-lg text-sm text-foreground hover-elevate"
              >
                {t(link.label)}
              </Link>
            ),
          )}
          <div className="pt-3 flex flex-col gap-2">
            <Link
              href="/login"
              className="text-center text-sm font-medium px-4 py-2.5 rounded-lg border border-border text-foreground"
            >
              {t("mk_login")}
            </Link>
            <Link
              href="/register/sme"
              className="text-center text-sm font-semibold px-4 py-2.5 rounded-lg bg-gold text-ink"
            >
              {t("mk_get_started")}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

const FOOTER_COLUMNS: Array<{ title: TranslationKey; links: Array<{ label: TranslationKey; href: string }> }> = [
  {
    title: "mk_footer_product",
    links: [
      { label: "mk_footer_fin_identity", href: "/#product" },
      { label: "mk_footer_marketplace", href: "/#product" },
      { label: "mk_footer_esg", href: "/#product" },
      { label: "mk_footer_kyb", href: "/#product" },
    ],
  },
  {
    title: "mk_footer_solutions",
    links: [
      { label: "mk_footer_smes", href: "/" },
      { label: "mk_nav_banks", href: "/banks" },
      { label: "mk_nav_government", href: "/government" },
      { label: "mk_nav_funding", href: "/funding-institutions" },
    ],
  },
  {
    title: "mk_footer_platform",
    links: [
      { label: "mk_login", href: "/login" },
      { label: "mk_footer_register_sme", href: "/register/sme" },
      { label: "mk_footer_register_funding", href: "/register/funding-institution" },
    ],
  },
];

function MarketingFooter() {
  const { t } = useI18n();
  return (
    <footer className="bg-ink text-white">
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Wordmark tone="dark" />
            <p className="text-sm text-white/60 leading-relaxed max-w-xs">
              {t("mk_footer_tagline")}
            </p>
          </div>
          {FOOTER_COLUMNS.map(col => (
            <nav key={col.title} aria-label={t(col.title)}>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-white/40 mb-4">
                {t(col.title)}
              </h3>
              <ul className="space-y-2.5">
                {col.links.map(link => (
                  <li key={link.label}>
                    {link.href.includes("#") ? (
                      <a href={link.href} className="text-sm text-white/70 hover:text-white transition-colors">
                        {t(link.label)}
                      </a>
                    ) : (
                      <Link href={link.href} className="text-sm text-white/70 hover:text-white transition-colors">
                        {t(link.label)}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/50">{t("mk_footer_copyright")}</p>
          <p className="font-display text-xs text-gold tracking-wide">{t("mk_footer_born")}</p>
        </div>
      </div>
    </footer>
  );
}

export function MarketingLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [location]);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-ink text-foreground">
      <MarketingNav />
      <main className="flex-1">{children}</main>
      <MarketingFooter />
    </div>
  );
}
