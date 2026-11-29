import { Link } from "wouter";
import {
  useGetCompanySummary, getGetCompanySummaryQueryKey,
  useGetFinancialIdentity, getGetFinancialIdentityQueryKey,
  useGetCompany, getGetCompanyQueryKey,
  useMyCompanyId,
  type CompositeRisk,
  type ReadinessCategoryKey,
} from "@/api";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TrendingUp, Leaf, Shield, FileText, Building2,
  CheckCircle2, XCircle, AlertCircle, AlertTriangle, ChevronRight, Target
} from "lucide-react";

type ReadinessCategory = {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
  score: number;
  maxScore: number;
  status: "strong" | "good" | "needs_work" | "critical";
  items: { label: string; met: boolean; impact: "high" | "medium" | "low" }[];
  aiInsight: string;
  actionLabel: string;
  actionHref: string;
};

const CATEGORY_META: Record<ReadinessCategoryKey, {
  labelKey: TranslationKey;
  icon: React.ElementType;
  color: string;
  actionLabelKey: TranslationKey;
}> = {
  financial: { labelKey: "sme_cat_financial", icon: TrendingUp, color: "text-indigo-400", actionLabelKey: "sme_action_view_financial_identity" },
  documentation: { labelKey: "sme_cat_documentation", icon: FileText, color: "text-blue-400", actionLabelKey: "sme_action_open_documents" },
  business: { labelKey: "sme_cat_business", icon: Building2, color: "text-orange-400", actionLabelKey: "sme_action_update_profile" },
  credit: { labelKey: "sme_cat_credit", icon: Shield, color: "text-amber-400", actionLabelKey: "sme_kpi_action_credit" },
  esg: { labelKey: "sme_cat_esg", icon: Leaf, color: "text-emerald-400", actionLabelKey: "sme_action_complete_esg" },
  compliance: { labelKey: "sme_cat_compliance", icon: CheckCircle2, color: "text-purple-400", actionLabelKey: "sme_action_view_compliance" },
};

const CHECK_META: Record<string, { labelKey: TranslationKey; impact: "high" | "medium" | "low" }> = {
  financial_identity_generated: { labelKey: "sme_check_financial_identity_generated", impact: "high" },
  audited_statements_verified: { labelKey: "sme_check_audited_statements_verified", impact: "high" },
  positive_net_profit: { labelKey: "sme_check_positive_net_profit", impact: "high" },
  documents_uploaded: { labelKey: "sme_check_documents_uploaded", impact: "high" },
  documents_verified: { labelKey: "sme_check_documents_verified", impact: "high" },
  account_verified: { labelKey: "sme_check_account_verified", impact: "high" },
  operating_two_years: { labelKey: "sme_check_operating_two_years", impact: "high" },
  ten_or_more_employees: { labelKey: "sme_check_ten_or_more_employees", impact: "medium" },
  credit_score_65_plus: { labelKey: "sme_check_credit_score_65_plus", impact: "high" },
  debt_ratio_below_60pct: { labelKey: "sme_check_debt_ratio_below_60pct", impact: "high" },
  composite_risk_low: { labelKey: "sme_check_composite_risk_low", impact: "medium" },
  esg_assessment_completed: { labelKey: "sme_check_esg_assessment_completed", impact: "high" },
  esg_rating_a_or_better: { labelKey: "sme_check_esg_rating_a_or_better", impact: "medium" },
  tax_compliance_90_plus: { labelKey: "sme_check_tax_compliance_90_plus", impact: "high" },
  social_security_compliant: { labelKey: "sme_check_social_security_compliant", impact: "high" },
};

const RISK_TRIGGER_KEYS: Record<string, TranslationKey> = {
  tax_delinquency_blocks_tier1_lending: "sme_risk_trigger_tax_delinquency_blocks_tier1_lending",
  expired_municipality_license: "sme_risk_trigger_expired_municipality_license",
};

function riskBarColor(value: number) {
  return value <= 25 ? "#0F5132" : value <= 45 ? "#C9A24B" : "#C0392B";
}

function CategoryCard({ cat }: { cat: ReadinessCategory }) {
  const { t } = useI18n();
  const statusConfig = {
    strong: { color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", label: t("sme_status_strong") },
    good: { color: "text-teal-400", bg: "bg-teal-500/10 border-teal-500/20", label: t("sme_status_good") },
    needs_work: { color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20", label: t("sme_status_needs_work") },
    critical: { color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", label: t("sme_status_critical") },
  }[cat.status];

  const impactLabels = {
    high: t("sme_impact_high"),
    medium: t("sme_impact_medium"),
    low: t("sme_impact_low"),
  };

  const pct = Math.round((cat.score / cat.maxScore) * 100);

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg" style={{ background: `${cat.color.replace("text-", "")}18`.replace("18", "1a") }}>
              <cat.icon className={`w-4 h-4 ${cat.color}`} />
            </div>
            <div>
              <p className="text-sm font-semibold">{cat.label}</p>
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${statusConfig.bg} ${statusConfig.color}`}>{statusConfig.label}</span>
            </div>
          </div>
          <div className="text-end">
            <p className={`text-2xl font-bold tabular-nums ${cat.color}`}>{cat.score}<span className="text-sm text-muted-foreground">/{cat.maxScore}</span></p>
            <p className="text-xs text-muted-foreground">{pct}% {t("sme_pct_complete")}</p>
          </div>
        </div>

        <div className="w-full bg-muted rounded-full h-1.5 mb-4">
          <div className="h-1.5 rounded-full transition-all" style={{
            background: cat.status === "strong" ? "#0F5132" : cat.status === "good" ? "#2A2E37" : cat.status === "needs_work" ? "#C9A24B" : "#C0392B",
            width: `${pct}%`
          }} />
        </div>

        <div className="space-y-1.5 mb-4">
          {cat.items.map((item, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              {item.met ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              ) : item.impact === "high" ? (
                <XCircle className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
              )}
              <span className={item.met ? "text-muted-foreground" : item.impact === "high" ? "text-foreground" : "text-muted-foreground"}>
                {item.label}
              </span>
              {!item.met && (
                <span className={`ms-auto text-[10px] px-1.5 py-0.5 rounded ${
                  item.impact === "high" ? "bg-red-500/10 text-red-400" :
                  item.impact === "medium" ? "bg-amber-500/10 text-amber-400" :
                  "bg-blue-500/10 text-blue-400"
                }`}>{impactLabels[item.impact]}</span>
              )}
            </div>
          ))}
        </div>

        <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50 mb-3">
          <p className="text-[11px] text-muted-foreground leading-relaxed">{cat.aiInsight}</p>
        </div>

        <Link href={cat.actionHref}>
          <Button variant="outline" size="sm" className="w-full gap-1.5 text-xs h-8">
            {cat.actionLabel} <ChevronRight className="w-3 h-3 rtl:rotate-180" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

function CompositeRiskPanel({ risk }: { risk: CompositeRisk }) {
  const { t } = useI18n();
  const bandConfig = {
    low: { color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", label: t("sme_risk_band_low") },
    medium: { color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20", label: t("sme_risk_band_medium") },
    high: { color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", label: t("sme_risk_band_high") },
  }[risk.riskBand];

  const bars = [
    { label: t("sme_risk_financial"), value: risk.financialRisk },
    { label: t("sme_risk_operational"), value: risk.operationalRisk },
    { label: t("sme_risk_compliance"), value: risk.complianceRisk },
    { label: t("sme_risk_market"), value: risk.marketRisk },
  ];

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-muted/40">
              <Shield className={`w-4 h-4 ${bandConfig.color}`} />
            </div>
            <div>
              <p className="text-sm font-semibold">{t("sme_risk_title")}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t("sme_risk_subtitle")}</p>
            </div>
          </div>
          <div className="text-end">
            <p className={`text-2xl font-bold tabular-nums ${bandConfig.color}`}>{Math.round(risk.compositeRiskScore)}<span className="text-sm text-muted-foreground">/100</span></p>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${bandConfig.bg} ${bandConfig.color}`}>{bandConfig.label}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 mb-4">
          {bars.map(bar => (
            <div key={bar.label}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-muted-foreground">{bar.label}</span>
                <span className="font-medium tabular-nums">{Math.round(bar.value)}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5">
                <div className="h-1.5 rounded-full transition-all" style={{ background: riskBarColor(bar.value), width: `${Math.min(bar.value, 100)}%` }} />
              </div>
            </div>
          ))}
        </div>

        {risk.triggers.length > 0 && (
          <div className="space-y-1.5">
            {risk.triggers.map(trigger => (
              <div key={trigger} className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/20">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-400">
                  {trigger in RISK_TRIGGER_KEYS ? t(RISK_TRIGGER_KEYS[trigger]) : trigger.replace(/_/g, " ")}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function ReadinessBreakdown() {
  const { t } = useI18n();
  const COMPANY_ID = useMyCompanyId();
  const { data: summary } = useGetCompanySummary(COMPANY_ID, {
    query: { queryKey: getGetCompanySummaryQueryKey(COMPANY_ID) }
  });
  const { data: fi } = useGetFinancialIdentity(COMPANY_ID, {
    query: { queryKey: getGetFinancialIdentityQueryKey(COMPANY_ID) }
  });
  const { data: company } = useGetCompany(COMPANY_ID, {
    query: { queryKey: getGetCompanyQueryKey(COMPANY_ID) }
  });

  const breakdown = summary?.readinessBreakdown;

  const insightFor = (key: ReadinessCategoryKey): string => {
    switch (key) {
      case "financial":
        return t("sme_insight_financial").replace("{n}", (summary?.financialIdentityScore ?? 0).toFixed(0));
      case "documentation":
        return t("sme_insight_documentation")
          .replace("{a}", String(summary?.verifiedDocuments ?? 0))
          .replace("{b}", String(summary?.requiredDocuments ?? 0))
          .replace("{c}", String(3 - Math.min(summary?.verifiedDocuments ?? 0, 3)));
      case "business":
        return t("sme_insight_business").replace("{n}", String(new Date().getFullYear() - (company?.foundedYear ?? new Date().getFullYear())));
      case "credit":
        return t("sme_insight_credit").replace("{n}", (fi?.creditScore ?? 0).toFixed(0));
      case "esg":
        return t("sme_insight_esg").replace("{n}", (summary?.esgScore ?? 0).toFixed(0));
      case "compliance":
        return t("sme_insight_compliance");
    }
  };

  const actionHrefFor = (key: ReadinessCategoryKey): string =>
    key === "documentation" ? "/sme/kyb" : `/companies/${COMPANY_ID}`;

  const categories: ReadinessCategory[] = (breakdown?.categories ?? []).map(cat => {
    const meta = CATEGORY_META[cat.key];
    return {
      id: cat.key,
      label: t(meta.labelKey),
      icon: meta.icon,
      color: meta.color,
      score: Math.round(cat.score),
      maxScore: cat.maxScore,
      status: cat.status,
      items: cat.checks.map(check => {
        const checkMeta = CHECK_META[check.key];
        return {
          label: checkMeta ? t(checkMeta.labelKey) : check.key.replace(/_/g, " "),
          met: check.met,
          impact: checkMeta?.impact ?? "medium",
        };
      }),
      aiInsight: insightFor(cat.key),
      actionLabel: t(meta.actionLabelKey),
      actionHref: actionHrefFor(cat.key),
    };
  });

  return (
    <section id="readiness" className="space-y-4 scroll-mt-6">
      <div>
        <h2 className="text-lg font-bold tracking-tight">{t("sme_readiness_title")}</h2>
        <p className="text-muted-foreground text-sm mt-0.5">{t("sme_readiness_subtitle")}</p>
      </div>

      {!breakdown ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-64 w-full rounded-xl" />)}
        </div>
      ) : (
        <>
          <div className="p-3 rounded-lg bg-muted/40 border border-border/50 flex items-start gap-2">
            <Target className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{t("sme_readiness_ai_insight")}</span>
              {t("sme_readiness_ai_body_1")}{" "}
              <span className="font-semibold">{breakdown.overallScore}</span>{" "}
              {t("sme_readiness_ai_body_2")}{" "}
              <span className="font-semibold text-emerald-400">{breakdown.projectedScore}</span>
              {t("sme_readiness_ai_body_3")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {categories.map(cat => <CategoryCard key={cat.id} cat={cat} />)}
          </div>

          {summary?.compositeRisk && <CompositeRiskPanel risk={summary.compositeRisk} />}
        </>
      )}
    </section>
  );
}
