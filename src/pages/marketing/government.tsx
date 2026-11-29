import { Link } from "wouter";
import { ArrowRight, ClipboardList, Target, Map } from "lucide-react";
import { MarketingLayout, Reveal } from "@/components/marketing/marketing-layout";
import { useI18n } from "@/lib/i18n";

const BUILDER_STEPS = [
  "gv_step_basics", "gv_step_funding", "gv_step_eligibility", "gv_step_documents",
  "gv_step_evaluation", "gv_step_matching", "gv_step_preview", "gv_step_publish",
] as const;

const IMPACT_STATS = [
  { value: "482", labelKey: "gv_impact_jobs" },
  { value: "34", labelKey: "gv_impact_women" },
  { value: "21", labelKey: "gv_impact_youth" },
  { value: "72/100", labelKey: "gv_impact_carbon" },
] as const;

const GOVERNORATES = [
  { nameKey: "gv_gov_amman", share: 42 },
  { nameKey: "gv_gov_irbid", share: 18 },
  { nameKey: "gv_gov_zarqa", share: 14 },
  { nameKey: "gv_gov_aqaba", share: 9 },
  { nameKey: "gv_gov_other", share: 17 },
] as const;

const IMPACT_FEATURES = [
  { icon: ClipboardList, titleKey: "gv_feat_ben_title", textKey: "gv_feat_ben_text" },
  { icon: Target, titleKey: "gv_feat_out_title", textKey: "gv_feat_out_text" },
  { icon: Map, titleKey: "gv_feat_geo_title", textKey: "gv_feat_geo_text" },
] as const;

function ImpactMock() {
  const { t } = useI18n();
  return (
    <div className="rounded-2xl border border-card-border bg-card p-6 shadow-lg max-w-md mx-auto lg:mx-0" aria-hidden="true">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm font-semibold">{t("gv_mock_title")}</p>
        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border border-card-border text-muted-foreground">
          {t("gv_mock_live")}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 mb-6">
        {IMPACT_STATS.map(stat => (
          <div key={stat.labelKey} className="rounded-lg bg-secondary p-3">
            <p className="font-display text-xl font-bold text-ink dark:text-white">{stat.value}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{t(stat.labelKey)}</p>
          </div>
        ))}
      </div>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-3">{t("gv_mock_disbursement")}</p>
      <div className="space-y-2.5">
        {GOVERNORATES.map((gov, i) => (
          <div key={gov.nameKey} className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground w-14 shrink-0">{t(gov.nameKey)}</span>
            <div className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
              <div
                className={`h-full rounded-full ${i === 0 ? "bg-gold" : "bg-ink dark:bg-white/60"}`}
                style={{ width: `${gov.share}%` }}
              />
            </div>
            <span className="font-display text-xs font-semibold w-9 text-end">{gov.share}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Government() {
  const { t } = useI18n();
  return (
    <MarketingLayout>
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-24 lg:pt-24 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-3">{t("gv_kicker")}</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08]">
            {t("gv_hero_title")}
          </h1>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-lg">{t("gv_hero_sub")}</p>
          <div className="mt-10">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-sm font-semibold px-6 py-3 rounded-lg bg-ink text-white dark:bg-white dark:text-ink hover-elevate active-elevate-2"
            >
              {t("gv_hero_cta")}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
        <ImpactMock />
      </section>

      <section className="bg-ink text-white">
        <div className="max-w-6xl mx-auto px-6 py-24 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold mb-3">{t("gv_builder_kicker")}</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">{t("gv_builder_title")}</h2>
            <p className="mt-4 text-white/60 leading-relaxed max-w-lg">{t("gv_builder_sub")}</p>
          </Reveal>
          <Reveal delay={150}>
            <ol className="grid grid-cols-2 gap-x-8 gap-y-3">
              {BUILDER_STEPS.map((stepKey, i) => (
                <li key={stepKey} className="flex items-center gap-3 text-sm">
                  <span className="font-display text-xs font-bold text-gold w-6 shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-white/80">{t(stepKey)}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-24">
        <Reveal className="max-w-2xl mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">{t("gv_impact_title")}</h2>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {IMPACT_FEATURES.map((feature, i) => (
            <Reveal key={feature.titleKey} delay={i * 120}>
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
            <h2 className="text-3xl font-bold tracking-tight">{t("gv_cta_title")}</h2>
            <div className="mt-8">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-sm font-semibold px-6 py-3 rounded-lg bg-gold text-ink hover:bg-amber-300 transition-colors"
              >
                {t("gv_cta_button")}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </MarketingLayout>
  );
}
