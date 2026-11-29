import { Link } from "wouter";
import {
  ArrowRight, Banknote, Brain, Building2, Fingerprint, Globe2, Landmark,
  Leaf, ShieldCheck, Store, Zap, BadgeCheck,
} from "lucide-react";
import { MarketingLayout, Reveal, SummitMark } from "@/components/marketing/marketing-layout";
import { useInView } from "@/hooks/use-in-view";
import { useCountUp } from "@/hooks/use-count-up";
import { useI18n } from "@/lib/i18n";

function HeroVisual() {
  const { t } = useI18n();
  return (
    <div className="relative w-full max-w-md mx-auto lg:mx-0" aria-hidden="true">
      <svg viewBox="0 0 400 300" fill="none" className="absolute inset-x-0 -top-8 w-full opacity-90">
        <path
          d="M20,240 L90,180 L150,204 L215,120 L270,148 L330,64 L356,44"
          stroke="#C9CBD1"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
          className="summit-draw"
        />
        <circle cx="356" cy="44" r="7" fill="#C9A24B" className="summit-node" />
      </svg>

      <div className="relative mt-24 animate-float">
        <div className="rounded-2xl bg-ink text-white p-6 shadow-xl border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <SummitMark size={14} />
              <span className="font-display font-bold text-sm tracking-tight">
                ATLAS<span className="text-gold">.</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded border border-white/20 text-white/50">
                {t("lp_hv_sample")}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-white/50">{t("lp_hv_financial_id")}</span>
            </div>
          </div>

          <p className="text-sm font-medium">{t("lp_hv_company")}</p>
          <p className="text-xs text-white/50 mb-6">{t("lp_hv_company_meta")}</p>

          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/50 mb-1">{t("lp_hv_credit_score")}</p>
              <p className="font-display text-5xl font-bold text-gold leading-none">
                78<span className="text-2xl text-white/40">/100</span>
              </p>
            </div>
            <div className="text-end space-y-2">
              <div className="flex items-center justify-end gap-1.5 text-xs">
                <Leaf className="w-3.5 h-3.5 text-emerald-300" />
                <span className="text-white/70">ESG</span>
                <span className="font-display font-bold">AA</span>
              </div>
              <div className="flex items-center justify-end gap-1.5 text-xs">
                <BadgeCheck className="w-3.5 h-3.5 text-gold" />
                <span className="text-white/70">{t("lp_hv_kyb_verified")}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10">
            <p className="text-xs text-white/60">{t("lp_hv_score_update")}</p>
          </div>
        </div>

        <div className="absolute -end-4 -bottom-6 sm:-end-10 animate-float-delayed">
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-card-border dark:border-white/10 shadow-lg px-4 py-3 flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-gold" />
            <div>
              <p className="text-xs font-semibold text-ink dark:text-white">{t("lp_hv_matched")}</p>
              <p className="text-[11px] text-muted-foreground">{t("lp_hv_fit")}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const STATS = [
  { value: 5, suffix: "", labelKey: "lp_stat_portals" },
  { value: 12, suffix: "", labelKey: "lp_stat_governorates" },
  { value: 14, suffix: "", labelKey: "lp_stat_doctypes" },
] as const;

function StatBand() {
  const { t } = useI18n();
  const { ref, inView } = useInView<HTMLDivElement>(0.4);
  const values = [
    useCountUp(STATS[0].value, inView),
    useCountUp(STATS[1].value, inView),
    useCountUp(STATS[2].value, inView),
  ];

  return (
    <section aria-label={t("lp_stats_aria")} className="bg-ink text-white">
      <div ref={ref} className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 sm:grid-cols-3 gap-10 text-center">
        {STATS.map((stat, i) => (
          <div key={stat.labelKey}>
            <p className="font-display text-4xl sm:text-5xl font-bold text-gold tabular-nums">
              {values[i].toLocaleString("en-US")}
              {stat.suffix}
            </p>
            <p className="mt-2 text-sm text-white/60">{t(stat.labelKey)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const FLOW_STEPS = [
  { icon: Building2, titleKey: "lp_flow_sme_title", textKey: "lp_flow_sme_text" },
  { icon: Landmark, titleKey: "lp_flow_bank_title", textKey: "lp_flow_bank_text" },
  { icon: Banknote, titleKey: "lp_flow_fund_title", textKey: "lp_flow_fund_text" },
] as const;

function FlowDiagram() {
  const { t } = useI18n();
  const { ref, inView } = useInView<HTMLDivElement>(0.3);

  return (
    <section className="bg-secondary/50">
      <div className="max-w-6xl mx-auto px-6 py-24">
        <Reveal className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">{t("lp_flow_title")}</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">{t("lp_flow_sub")}</p>
        </Reveal>

        <div ref={ref} className="relative">
          <svg
            aria-hidden="true"
            className="hidden md:block absolute top-10 start-[16%] w-[68%] h-4"
            viewBox="0 0 100 4"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0,2 L100,2"
              stroke="#C9A24B"
              strokeWidth="2"
              pathLength="1"
              style={{ strokeDasharray: 1, strokeDashoffset: inView ? 0 : 1 }}
              className="[transition:stroke-dashoffset_1.6s_ease_0.3s] motion-reduce:transition-none"
            />
          </svg>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {FLOW_STEPS.map((step, i) => (
              <Reveal key={step.titleKey} delay={i * 150}>
                <div className="relative flex flex-col items-center text-center">
                  <div className="w-20 h-20 rounded-2xl bg-white dark:bg-slate-900 border border-card-border dark:border-white/10 shadow-sm flex items-center justify-center relative z-10">
                    <step.icon className="w-8 h-8 text-ink dark:text-white" strokeWidth={2} />
                    <span className="absolute -top-1 -end-1 w-3 h-3 rounded-full bg-gold border-2 border-white dark:border-slate-900" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold">{t(step.titleKey)}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-xs">{t(step.textKey)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: Fingerprint, titleKey: "lp_feat_fi_title", textKey: "lp_feat_fi_text" },
  { icon: Brain, titleKey: "lp_feat_ai_title", textKey: "lp_feat_ai_text" },
  { icon: Leaf, titleKey: "lp_feat_esg_title", textKey: "lp_feat_esg_text" },
  { icon: Store, titleKey: "lp_feat_mkt_title", textKey: "lp_feat_mkt_text" },
  { icon: ShieldCheck, titleKey: "lp_feat_kyb_title", textKey: "lp_feat_kyb_text" },
  { icon: Zap, titleKey: "lp_feat_onetap_title", textKey: "lp_feat_onetap_text" },
] as const;

function FeatureGrid() {
  const { t } = useI18n();
  return (
    <section id="product" className="scroll-mt-16">
      <div className="max-w-6xl mx-auto px-6 py-24">
        <Reveal className="max-w-2xl mb-16">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-3">{t("lp_product_kicker")}</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">{t("lp_product_title")}</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">{t("lp_product_sub")}</p>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature, i) => (
            <Reveal key={feature.titleKey} delay={(i % 3) * 120}>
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
      </div>
    </section>
  );
}

const HOW_STEPS = [
  { step: "01", titleKey: "lp_how1_title", textKey: "lp_how1_text" },
  { step: "02", titleKey: "lp_how2_title", textKey: "lp_how2_text" },
  { step: "03", titleKey: "lp_how3_title", textKey: "lp_how3_text" },
] as const;

function HowItWorks() {
  const { t } = useI18n();
  return (
    <section className="bg-secondary/50">
      <div className="max-w-6xl mx-auto px-6 py-24">
        <Reveal className="max-w-2xl mb-16">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-3">{t("lp_how_kicker")}</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">{t("lp_how_title")}</h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {HOW_STEPS.map((item, i) => (
            <Reveal key={item.step} delay={i * 150}>
              <div className="relative pt-2">
                <p className="font-display text-5xl font-bold text-gold/40" aria-hidden="true">
                  {item.step}
                </p>
                <h3 className="mt-4 font-semibold text-lg">{t(item.titleKey)}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{t(item.textKey)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const AUDIENCES = [
  { href: "/banks", icon: Landmark, titleKey: "lp_aud_banks_title", textKey: "lp_aud_banks_text" },
  { href: "/government", icon: Globe2, titleKey: "lp_aud_gov_title", textKey: "lp_aud_gov_text" },
  { href: "/funding-institutions", icon: Banknote, titleKey: "lp_aud_fund_title", textKey: "lp_aud_fund_text" },
] as const;

function AudienceTeasers() {
  const { t } = useI18n();
  return (
    <section id="solutions" className="scroll-mt-16">
      <div className="max-w-6xl mx-auto px-6 py-24">
        <Reveal className="max-w-2xl mb-16">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-3">{t("lp_aud_kicker")}</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">{t("lp_aud_title")}</h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {AUDIENCES.map((aud, i) => (
            <Reveal key={aud.href} delay={i * 120}>
              <Link
                href={aud.href}
                className="group flex flex-col h-full rounded-2xl border border-card-border bg-card p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-gold/60 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <div className="w-11 h-11 rounded-xl bg-ink dark:bg-white/10 flex items-center justify-center mb-5">
                  <aud.icon className="w-5 h-5 text-white" strokeWidth={2} />
                </div>
                <h3 className="font-semibold text-base mb-2">{t(aud.titleKey)}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">{t(aud.textKey)}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                  {t("lp_aud_learn_more")}
                  <ArrowRight className="w-4 h-4 text-amber-600 dark:text-amber-400 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 motion-reduce:transition-none" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function ClosingCta() {
  const { t } = useI18n();
  return (
    <section className="bg-ink text-white">
      <div className="max-w-6xl mx-auto px-6 py-24 text-center">
        <Reveal>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight max-w-2xl mx-auto">{t("lp_cta_title")}</h2>
          <p className="mt-4 text-white/60 max-w-xl mx-auto leading-relaxed">{t("lp_cta_sub")}</p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/register/sme"
              className="w-full sm:w-auto text-sm font-semibold px-6 py-3 rounded-lg bg-gold text-ink hover:bg-amber-300 transition-colors"
            >
              {t("mk_get_started")}
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto text-sm font-medium px-6 py-3 rounded-lg border border-white/20 text-white hover:bg-white/5 transition-colors"
            >
              {t("mk_login")}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function Landing() {
  const { t } = useI18n();
  return (
    <MarketingLayout>
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-24 lg:pt-24 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div>
          <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight leading-[1.08]">
            {t("lp_hero_title")}
          </h1>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-lg">{t("lp_hero_sub")}</p>
          <div className="mt-10 flex flex-col sm:flex-row gap-3">
            <Link
              href="/register/sme"
              className="inline-flex items-center justify-center gap-2 text-sm font-semibold px-6 py-3 rounded-lg bg-ink text-white dark:bg-white dark:text-ink hover-elevate active-elevate-2"
            >
              {t("mk_get_started")}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
            <a
              href="#product"
              className="inline-flex items-center justify-center text-sm font-medium px-6 py-3 rounded-lg border border-border text-foreground hover-elevate active-elevate-2"
            >
              {t("lp_hero_cta_secondary")}
            </a>
          </div>
        </div>

        <HeroVisual />
      </section>

      <StatBand />
      <FlowDiagram />
      <FeatureGrid />
      <HowItWorks />
      <AudienceTeasers />
      <ClosingCta />
    </MarketingLayout>
  );
}
