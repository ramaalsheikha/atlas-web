import { Link } from "wouter";
import { ArrowRight, Brain, ClipboardList, Scale, PieChart } from "lucide-react";
import { MarketingLayout, Reveal } from "@/components/marketing/marketing-layout";
import { useI18n } from "@/lib/i18n";

const KPIS = [
  { valueKey: "bk_kpi1_value", labelKey: "bk_kpi1_label" },
  { valueKey: "bk_kpi2_value", labelKey: "bk_kpi2_label" },
  { valueKey: "bk_kpi3_value", labelKey: "bk_kpi3_label" },
  { valueKey: "bk_kpi4_value", labelKey: "bk_kpi4_label" },
] as const;

const FEATURES = [
  { icon: Brain, titleKey: "bk_feat_memo_title", textKey: "bk_feat_memo_text" },
  { icon: ClipboardList, titleKey: "bk_feat_disc_title", textKey: "bk_feat_disc_text" },
  { icon: Scale, titleKey: "bk_feat_queue_title", textKey: "bk_feat_queue_text" },
  { icon: PieChart, titleKey: "bk_feat_port_title", textKey: "bk_feat_port_text" },
] as const;

function ApplicationMock() {
  const { t } = useI18n();
  return (
    <div className="rounded-2xl bg-ink text-white p-6 shadow-xl border border-white/10 max-w-md mx-auto lg:mx-0 animate-float" aria-hidden="true">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-semibold">{t("bk_memo_title")}</p>
        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border border-white/20 text-white/50">
          {t("bk_memo_draft")}
        </span>
      </div>
      <p className="text-xs text-white/50 mb-6">{t("bk_memo_status")}</p>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: t("bk_memo_risk"), value: "74" },
          { label: t("bk_memo_match"), value: "88%" },
          { label: t("bk_memo_requested"), value: "180K" },
        ].map(item => (
          <div key={item.label} className="rounded-lg bg-white/5 p-3 text-center">
            <p className="text-[10px] uppercase tracking-wider text-white/50 leading-tight">{item.label}</p>
            <p className="font-display text-xl font-bold text-gold mt-1">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2.5 text-xs">
        {[
          [t("bk_memo_identity"), "78/100"],
          [t("bk_memo_esg"), "AA · 76/100"],
          [t("bk_memo_docs"), "8 / 8"],
        ].map(([label, value]) => (
          <div key={label} className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-white/60">{label}</span>
            <span className="font-display font-semibold">{value}</span>
          </div>
        ))}
      </div>
      <p className="mt-5 text-xs text-white/60">{t("bk_memo_recommendation")}</p>
    </div>
  );
}

export default function Banks() {
  const { t } = useI18n();
  return (
    <MarketingLayout>
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-24 lg:pt-24 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-3">{t("bk_kicker")}</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08]">
            {t("bk_hero_title")}
          </h1>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-lg">{t("bk_hero_sub")}</p>
          <div className="mt-10">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-sm font-semibold px-6 py-3 rounded-lg bg-ink text-white dark:bg-white dark:text-ink hover-elevate active-elevate-2"
            >
              {t("bk_hero_cta")}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
        <ApplicationMock />
      </section>

      <section aria-label={t("bk_kpis_aria")} className="bg-ink text-white">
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
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">{t("bk_file_title")}</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">{t("bk_file_sub")}</p>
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
            <h2 className="text-3xl font-bold tracking-tight">{t("bk_cta_title")}</h2>
            <div className="mt-8">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-sm font-semibold px-6 py-3 rounded-lg bg-gold text-ink hover:bg-amber-300 transition-colors"
              >
                {t("bk_cta_button")}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </MarketingLayout>
  );
}
