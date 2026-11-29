import { Link } from "wouter";
import { ArrowRight, SlidersHorizontal, ShieldCheck, FileCheck2, Wallet } from "lucide-react";
import { MarketingLayout, Reveal } from "@/components/marketing/marketing-layout";
import { useI18n } from "@/lib/i18n";

const KPIS = [
  { valueKey: "fi_kpi1_value", labelKey: "fi_kpi1_label" },
  { valueKey: "fi_kpi2_value", labelKey: "fi_kpi2_label" },
  { valueKey: "fi_kpi3_value", labelKey: "fi_kpi3_label" },
  { valueKey: "fi_kpi4_value", labelKey: "fi_kpi4_label" },
] as const;

const FEATURES = [
  { icon: SlidersHorizontal, titleKey: "fi_feat_window_title", textKey: "fi_feat_window_text" },
  { icon: ShieldCheck, titleKey: "fi_feat_screen_title", textKey: "fi_feat_screen_text" },
  { icon: FileCheck2, titleKey: "fi_feat_evidence_title", textKey: "fi_feat_evidence_text" },
  { icon: Wallet, titleKey: "fi_feat_track_title", textKey: "fi_feat_track_text" },
] as const;

const APPLICANTS = [
  { nameKey: "fi_deal_levant", stageKey: "fi_mock_stage_disbursed", amount: "JOD 180,000" },
  { nameKey: "fi_deal_petra", stageKey: "fi_mock_stage_review", amount: "JOD 95,000" },
  { nameKey: "fi_deal_solar", stageKey: "fi_mock_stage_screening", amount: "JOD 240,000" },
] as const;

function WindowMock() {
  const { t } = useI18n();
  return (
    <div className="rounded-2xl bg-ink text-white p-6 shadow-xl border border-white/10 max-w-md mx-auto lg:mx-0 animate-float" aria-hidden="true">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm font-semibold">{t("fi_mock_title")}</p>
        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border border-white/20 text-white/50">
          {t("fi_mock_open")}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          [t("fi_mock_applicants"), "64"],
          [t("fi_mock_eligible"), "27"],
          [t("fi_mock_committed"), "JOD 1.4M"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg bg-white/5 p-3 text-center">
            <p className="text-[10px] uppercase tracking-wider text-white/50 leading-tight">{label}</p>
            <p className="font-display text-lg font-bold text-gold mt-1">{value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2.5 text-xs">
        {APPLICANTS.map(applicant => (
          <div key={applicant.nameKey} className="flex items-center justify-between border-b border-white/10 pb-2">
            <div>
              <p className="font-medium">{t(applicant.nameKey)}</p>
              <p className="text-white/50 text-[11px]">{t(applicant.stageKey)}</p>
            </div>
            <span className="font-display font-semibold">{applicant.amount}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FundingInstitutions() {
  const { t } = useI18n();
  return (
    <MarketingLayout>
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-24 lg:pt-24 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-3">{t("fi_kicker")}</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08]">
            {t("fi_hero_title")}
          </h1>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-lg">{t("fi_hero_sub")}</p>
          <div className="mt-10">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-sm font-semibold px-6 py-3 rounded-lg bg-ink text-white dark:bg-white dark:text-ink hover-elevate active-elevate-2"
            >
              {t("fi_hero_cta")}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
        <WindowMock />
      </section>

      <section aria-label={t("fi_kpis_aria")} className="bg-ink text-white">
        <div className="max-w-6xl mx-auto px-6 py-14 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {KPIS.map(kpi => (
            <div key={kpi.labelKey}>
              <p className="font-display text-3xl font-bold text-gold">{t(kpi.valueKey)}</p>
              <p className="mt-2 text-xs text-white/60">{t(kpi.labelKey)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-24">
        <Reveal className="max-w-2xl mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">{t("fi_section_title")}</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">{t("fi_section_sub")}</p>
        </Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {FEATURES.map((feature, i) => (
            <Reveal key={feature.titleKey} delay={(i % 2) * 120}>
              <article className="h-full rounded-2xl border border-card-border bg-card p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                <div className="relative w-11 h-11 rounded-xl bg-secondary flex items-center justify-center mb-5">
                  <feature.icon className="w-5 h-5 text-ink dark:text-white" strokeWidth={2} />
                  <span className="absolute -top-1 -end-1 w-2.5 h-2.5 rounded-full bg-gold" />
                </div>
                <h3 className="font-semibold text-base mb-2">{t(feature.titleKey)}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{t(feature.textKey)}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-secondary/50">
        <div className="max-w-6xl mx-auto px-6 py-20 text-center">
          <Reveal>
            <h2 className="text-3xl font-bold tracking-tight">{t("fi_cta_title")}</h2>
            <div className="mt-8">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-sm font-semibold px-6 py-3 rounded-lg bg-gold text-ink hover:bg-amber-300 transition-colors"
              >
                {t("fi_cta_button")}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </MarketingLayout>
  );
}
