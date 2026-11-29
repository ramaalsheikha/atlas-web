import {
  useGetCompanySummary, getGetCompanySummaryQueryKey,
  useGetFinancialIdentity, getGetFinancialIdentityQueryKey,
  useGetEsgAssessment, getGetEsgAssessmentQueryKey,
  useGetCarbonAccounting, getGetCarbonAccountingQueryKey,
  useGetCompany, getGetCompanyQueryKey,
  useListDocuments, getListDocumentsQueryKey,
  useFinancialDataStatus, getFinancialDataStatusQueryKey,
  useGetMatchedOpportunities, getGetMatchedOpportunitiesQueryKey,
  useMyCompany,
} from "@/api";
import { Link } from "wouter";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import {
  buildInsights, lastAnalyzedAt, sourceLabelKey,
  type Insight, type InsightSource, type Phrase,
} from "@/lib/advisor-engine";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Brain, AlertTriangle, Target, Lightbulb, ChevronRight,
  Star, CheckCircle2, Clock, FileText, Inbox,
} from "lucide-react";

const TYPE_CONFIG: Record<Insight["type"], { icon: React.ElementType; color: string; bg: string; labelKey: TranslationKey }> = {
  opportunity: { icon: Star, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", labelKey: "sme_insight_type_opportunity" },
  risk: { icon: AlertTriangle, color: "text-red-600 dark:text-red-400", bg: "bg-red-500/10 border-red-500/20", labelKey: "sme_insight_type_risk" },
  action: { icon: Target, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-500/10 border-blue-500/20", labelKey: "sme_insight_type_action" },
  achievement: { icon: CheckCircle2, color: "text-teal-600 dark:text-teal-400", bg: "bg-teal-500/10 border-teal-500/20", labelKey: "sme_insight_type_achievement" },
};

const PRIORITY_CONFIG: Record<Insight["priority"], { labelKey: TranslationKey; color: string }> = {
  critical: { labelKey: "sme_priority_critical", color: "text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/30" },
  high: { labelKey: "sme_priority_high", color: "text-orange-600 dark:text-orange-400 bg-orange-500/10 border-orange-500/30" },
  medium: { labelKey: "sme_priority_medium", color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/30" },
  low: { labelKey: "sme_priority_low", color: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/30" },
};

const DOT_COLOR: Record<Insight["type"], string> = {
  opportunity: "bg-emerald-500",
  risk: "bg-red-500",
  action: "bg-blue-500",
  achievement: "bg-teal-500",
};

type Translate = (key: TranslationKey) => string;

const NESTED_KEY = /^\{\{(.+)\}\}$/;

function resolvePhrase(t: Translate, phrase: Phrase): string {
  let text = t(phrase.key);
  for (const [name, raw] of Object.entries(phrase.vars ?? {})) {
    const nested = typeof raw === "string" ? NESTED_KEY.exec(raw) : null;
    const value = nested ? t(nested[1] as TranslationKey) : String(raw);
    text = text.split(`{${name}}`).join(value);
  }
  return text;
}

function SourceLine({ sources }: { sources: InsightSource[] }) {
  const { t } = useI18n();
  if (sources.length === 0) return null;

  return (
    <div className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
      <FileText className="w-3 h-3 flex-shrink-0 mt-0.5" />
      <p>
        <span className="font-medium">{t("adv_source_label")}</span>{" "}
        {sources.map((source, i) => {
          const key = sourceLabelKey(source.docType);
          const label = key ? t(key) : source.docType.replace(/_/g, " ");
          const period = source.period ? ` · ${source.period}` : "";
          const estimated = source.estimated ? ` · ${t("adv_source_estimated")}` : "";
          return (
            <span key={`${source.docType}-${source.documentId ?? i}`}>
              {i > 0 && "; "}
              {label}{period}{estimated}
            </span>
          );
        })}
      </p>
    </div>
  );
}

function InsightCard({ insight }: { insight: Insight }) {
  const { t } = useI18n();
  const typeCfg = TYPE_CONFIG[insight.type];
  const priorityCfg = PRIORITY_CONFIG[insight.priority];

  return (
    <Card className={`border ${typeCfg.bg}`}>
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg flex-shrink-0 ${typeCfg.bg}`}>
            <typeCfg.icon className={`w-4 h-4 ${typeCfg.color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${typeCfg.bg} ${typeCfg.color}`}>{t(typeCfg.labelKey)}</span>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${priorityCfg.color}`}>{t(priorityCfg.labelKey)}</span>
              <span className="text-[10px] text-muted-foreground ms-auto">{t("sme_advisor_confidence")} {insight.confidence}%</span>
            </div>
            <h3 className="text-sm font-semibold mb-1">{resolvePhrase(t, insight.title)}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">{resolvePhrase(t, insight.detail)}</p>
            <div className="p-2.5 rounded-lg bg-background/60 border border-border/50 mb-3">
              <p className="text-xs font-medium text-foreground mb-0.5">{t("sme_advisor_expected_impact")}</p>
              <p className="text-xs text-muted-foreground">{resolvePhrase(t, insight.impact)}</p>
            </div>
            {insight.evidence.length > 0 && (
              <div className="mb-3">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">{t("sme_advisor_evidence")}</p>
                <ul className="space-y-0.5">
                  {insight.evidence.map((phrase, i) => (
                    <li key={`${phrase.key}-${i}`} className="text-xs text-muted-foreground flex items-start gap-1.5">
                      <span className={`w-1 h-1 rounded-full mt-1.5 flex-shrink-0 ${DOT_COLOR[insight.type]}`} />
                      {resolvePhrase(t, phrase)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              {insight.actionLabel && insight.actionHref ? (
                <Link href={insight.actionHref}>
                  <Button size="sm" variant="outline" className={`gap-1.5 text-xs h-8 ${typeCfg.color} border-current/30`}>
                    {t(insight.actionLabel)} <ChevronRight className="w-3 h-3 rtl:rotate-180" />
                  </Button>
                </Link>
              ) : <span />}
              <SourceLine sources={insight.sources} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function InsightGroup({ titleKey, icon: Icon, tone, insights }: {
  titleKey: TranslationKey;
  icon?: React.ElementType;
  tone: string;
  insights: Insight[];
}) {
  const { t } = useI18n();
  if (insights.length === 0) return null;

  return (
    <div>
      <h2 className={`text-sm font-semibold mb-3 flex items-center gap-1.5 ${tone}`}>
        {Icon && <Icon className="w-4 h-4" />} {t(titleKey)}
      </h2>
      <div className="space-y-3">
        {insights.map(insight => <InsightCard key={insight.id} insight={insight} />)}
      </div>
    </div>
  );
}

export default function SmeAdvisor() {
  const { t, lang } = useI18n();
  const myCompanyQuery = useMyCompany();
  const COMPANY_ID = myCompanyQuery.data?.id;

  const summaryQuery = useGetCompanySummary(COMPANY_ID, {
    query: { queryKey: getGetCompanySummaryQueryKey(COMPANY_ID) }
  });
  const fiQuery = useGetFinancialIdentity(COMPANY_ID, {
    query: { queryKey: getGetFinancialIdentityQueryKey(COMPANY_ID) }
  });
  const esgQuery = useGetEsgAssessment(COMPANY_ID, {
    query: { queryKey: getGetEsgAssessmentQueryKey(COMPANY_ID) }
  });
  const carbonQuery = useGetCarbonAccounting(COMPANY_ID, {
    query: { queryKey: getGetCarbonAccountingQueryKey(COMPANY_ID) }
  });
  const companyQuery = useGetCompany(COMPANY_ID, {
    query: { queryKey: getGetCompanyQueryKey(COMPANY_ID) }
  });
  const documentsQuery = useListDocuments({ companyId: COMPANY_ID }, {
    query: {
      queryKey: getListDocumentsQueryKey({ companyId: COMPANY_ID }),
      enabled: COMPANY_ID != null,
    }
  });
  const financialDataQuery = useFinancialDataStatus(COMPANY_ID ?? 0, {
    query: { queryKey: getFinancialDataStatusQueryKey(COMPANY_ID ?? 0) }
  });
  const matchesQuery = useGetMatchedOpportunities(COMPANY_ID, {
    query: { queryKey: getGetMatchedOpportunitiesQueryKey(COMPANY_ID) }
  });

  const coreLoading =
    myCompanyQuery.isLoading
    || (COMPANY_ID != null && (
      summaryQuery.isLoading
      || documentsQuery.isLoading
      || financialDataQuery.isLoading
    ));

  const companyUnavailable = !myCompanyQuery.isLoading && COMPANY_ID == null;
  const coreFailed = summaryQuery.isError && documentsQuery.isError;

  const input = {
    companyId: COMPANY_ID,
    company: companyQuery.data,
    summary: summaryQuery.data,
    financialIdentity: fiQuery.data,
    financialData: financialDataQuery.data,
    esg: esgQuery.data,
    carbon: carbonQuery.data,
    documents: documentsQuery.data,
    matches: matchesQuery.data,
  };

  const insights = coreLoading || coreFailed ? [] : buildInsights(input);
  const analyzedAt = lastAnalyzedAt(input);

  const grouped = {
    critical: insights.filter(i => i.priority === "critical"),
    high: insights.filter(i => i.priority === "high"),
    medium: insights.filter(i => i.priority === "medium"),
    low: insights.filter(i => i.priority === "low"),
  };

  const stats = [
    { labelKey: "sme_advisor_stat_opportunities" as TranslationKey, count: insights.filter(i => i.type === "opportunity").length, text: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/10" },
    { labelKey: "sme_advisor_stat_risks" as TranslationKey, count: insights.filter(i => i.type === "risk").length, text: "text-red-600 dark:text-red-400", bg: "bg-red-500/10" },
    { labelKey: "sme_advisor_stat_actions" as TranslationKey, count: insights.filter(i => i.type === "action").length, text: "text-blue-600 dark:text-blue-400", bg: "bg-blue-500/10" },
    { labelKey: "sme_advisor_stat_achievements" as TranslationKey, count: insights.filter(i => i.type === "achievement").length, text: "text-teal-600 dark:text-teal-400", bg: "bg-teal-500/10" },
  ];

  const header = (
    <div className="flex items-start justify-between gap-4 flex-wrap">
      <div>
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-gold" />
          Folocode AI
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
          <Brain className="w-6 h-6 text-primary" />
          {t("sme_advisor_title")}
        </h1>
        <p className="text-muted-foreground text-sm mt-1.5">{t("sme_advisor_subtitle")}</p>
      </div>
      {analyzedAt && (
        <div className="text-end">
          <p className="text-xs text-muted-foreground">{t("sme_advisor_last_analyzed")}</p>
          <p className="text-xs font-medium flex items-center gap-1 justify-end">
            <Clock className="w-3 h-3" />
            {new Date(analyzedAt).toLocaleString(lang === "ar" ? "ar-JO" : "en-GB", {
              day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
            })}
          </p>
        </div>
      )}
    </div>
  );

  if (coreLoading) {
    return (
      <div className="space-y-6">
        {header}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-56 w-full rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (companyUnavailable) {
    return (
      <div className="space-y-6">
        {header}
        <Card>
          <CardContent className="p-8 flex flex-col items-center text-center gap-3">
            <Inbox className="w-8 h-8 text-muted-foreground" />
            <p className="text-sm font-semibold">{t("adv_no_company_title")}</p>
            <p className="text-xs text-muted-foreground max-w-md">{t("adv_no_company_detail")}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (coreFailed) {
    return (
      <div className="space-y-6">
        {header}
        <Card className="border-red-500/30 bg-red-500/5">
          <CardContent className="p-6 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold mb-1">{t("adv_error_title")}</p>
              <p className="text-xs text-muted-foreground">{t("adv_error_detail")}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map(stat => (
          <div key={stat.labelKey} className={`rounded-xl p-3 border ${stat.bg} border-current/20 flex items-center gap-3`}>
            <span className={`text-3xl font-bold tabular-nums ${stat.text}`}>{stat.count}</span>
            <span className="text-xs text-muted-foreground">{t(stat.labelKey)}</span>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/40 border border-border/50">
        <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground">{t("adv_provenance_note")}</p>
      </div>

      {insights.length === 0 ? (
        <Card>
          <CardContent className="p-8 flex flex-col items-center text-center gap-3">
            <Inbox className="w-8 h-8 text-muted-foreground" />
            <p className="text-sm font-semibold">{t("adv_empty_title")}</p>
            <p className="text-xs text-muted-foreground max-w-md">{t("adv_empty_detail")}</p>
            <Link href="/sme/kyb">
              <Button size="sm" className="gap-1.5 h-8 text-xs">
                {t("sme_action_upload_documents")} <ChevronRight className="w-3 h-3 rtl:rotate-180" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          <InsightGroup titleKey="adv_group_critical" icon={AlertTriangle} tone="text-red-600 dark:text-red-400" insights={grouped.critical} />
          <InsightGroup titleKey="sme_advisor_high_priority" icon={AlertTriangle} tone="text-orange-600 dark:text-orange-400" insights={grouped.high} />
          <InsightGroup titleKey="sme_advisor_medium_priority" icon={Lightbulb} tone="text-amber-600 dark:text-amber-400" insights={grouped.medium} />
          <InsightGroup titleKey="sme_advisor_other_insights" tone="text-muted-foreground" insights={grouped.low} />
        </>
      )}
    </div>
  );
}
