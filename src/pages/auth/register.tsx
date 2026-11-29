import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Building2, Globe2, Landmark, Banknote, ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { ThemeToggle, LangToggle } from "@/components/theme-lang-toggle";
import SmeRegister from "@/pages/auth/sme-register";
import GovRegister from "@/pages/auth/gov-register";
import FundingRegister from "@/pages/auth/funding-register";

export type RegisterTab = "company" | "government" | "bank" | "funding";

const TABS: Array<{ id: RegisterTab; icon: React.ElementType; en: string; ar: string }> = [
  { id: "company", icon: Building2, en: "Company", ar: "شركة" },
  { id: "government", icon: Globe2, en: "Government Organization", ar: "جهة حكومية" },
  { id: "bank", icon: Landmark, en: "Bank", ar: "بنك" },
  { id: "funding", icon: Banknote, en: "Funding Institution", ar: "مؤسسة تمويل" },
];

const T = {
  en: {
    tagline: "AI Financial Identity Platform · Jordan",
    back: "Back to sign in",
    kicker: "COMPANY ONBOARDING",
    title: "Standardized financial information. Better funding decisions.",
    body: "A single company profile that organizes financial, compliance and sustainability information into a consistent format for every participating institution.",
    bankTitle: "Bank registration",
    bankNotice: "Bank accounts are created by the ATLAS administrator. Contact your administrator.",
    footer: "Built in Jordan, for Jordan.",
  },
  ar: {
    tagline: "منصة الهوية المالية الذكية · الأردن",
    back: "العودة لتسجيل الدخول",
    kicker: "تسجيل الشركات",
    title: "معلومات مالية موحّدة. قرارات تمويل أفضل.",
    body: "ملف تعريف واحد للشركة ينظّم المعلومات المالية والامتثال والاستدامة في صيغة موحّدة لكل مؤسسة مشاركة.",
    bankTitle: "تسجيل البنوك",
    bankNotice: "يتم إنشاء حسابات البنوك من قبل مدير منصة أطلس. يرجى التواصل مع المدير.",
    footer: "بُنيت في الأردن، للأردن.",
  },
};

function BankNotice({ title, notice }: { title: string; notice: string }) {
  return (
    <div className="w-full rounded-2xl border border-card-border bg-card p-7 sm:p-8 shadow-lg">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-accent text-foreground">
        <Landmark className="w-6 h-6" />
      </div>
      <h1 className="text-xl font-bold mb-4">{title}</h1>
      <div role="note" className="flex items-start gap-3 text-sm text-muted-foreground bg-muted/40 border border-border rounded-lg px-4 py-4 leading-relaxed">
        <ShieldCheck className="w-5 h-5 flex-shrink-0 text-[#8A6D28] dark:text-[#C9A24B]" />
        <p>{notice}</p>
      </div>
    </div>
  );
}

export default function Register({ initialTab = "company" }: { initialTab?: RegisterTab }) {
  const { lang } = useI18n();
  const t = T[lang];
  const [tab, setTab] = useState<RegisterTab>(initialTab);

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <aside className="hidden lg:flex w-[420px] flex-shrink-0 flex-col justify-between bg-ink text-white p-10">
        <div className="flex items-center gap-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6,16 L8.4,14 L10.4,14.8 L12.4,11.6 L14.4,12.4 L16.4,9.2 L18,8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="18" cy="8" r="1.6" fill="#C9A24B" />
          </svg>
          <span className="font-display font-bold text-base tracking-tight">ATLAS<span className="text-[#C9A24B]">.</span></span>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A24B] mb-4">{t.kicker}</p>
          <h1 className="font-display text-3xl font-bold leading-tight mb-4">{t.title}</h1>
          <p className="text-sm leading-relaxed text-white/70 max-w-sm">{t.body}</p>
        </div>

        <p className="text-xs text-white/50">{t.footer}</p>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 max-w-3xl mx-auto">
          <Link href="/login" className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            {t.back}
          </Link>
          <div className="flex items-center gap-2">
            <LangToggle />
            <ThemeToggle />
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-6 pb-12">
          <div role="tablist" aria-label="Registration type" className="flex flex-wrap gap-2 mb-8">
            {TABS.map(item => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-card-border text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {active && <span aria-hidden="true" className="absolute -top-1 -end-1 w-2.5 h-2.5 rounded-full bg-gold" />}
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {lang === "ar" ? item.ar : item.en}
                </button>
              );
            })}
          </div>

          {tab === "company" && <SmeRegister />}
          {tab === "government" && <GovRegister />}
          {tab === "bank" && <BankNotice title={t.bankTitle} notice={t.bankNotice} />}
          {tab === "funding" && <FundingRegister />}
        </div>
      </main>
    </div>
  );
}
