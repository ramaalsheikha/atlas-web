import { Link } from "wouter";
import {
  useGetCompany, getGetCompanyQueryKey,
  useGetMatchedOpportunities, getGetMatchedOpportunitiesQueryKey,
  useGetCompanySummary, getGetCompanySummaryQueryKey,
  useGetFinancialIdentity, getGetFinancialIdentityQueryKey,
  useGetEsgAssessment, getGetEsgAssessmentQueryKey,
  useGetCarbonAccounting, getGetCarbonAccountingQueryKey,
  useListApplications, getListApplicationsQueryKey,
  useListOpportunities, getListOpportunitiesQueryKey,
  useMyCompanyId,
} from "@/api";
import { useI18n, statusLabel } from "@/lib/i18n";
import ReadinessBreakdown from "@/components/readiness-breakdown";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader, PipelineSteps, ProgressRail, Reveal, type StageStatus } from "@/components/pipeline";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from "recharts";
import {
  TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle2,
  ArrowRight, Target, FileText, Leaf, Shield, Zap, Building2,
  ChevronRight, Upload, Star, Info
} from "lucide-react";

function ScoreGauge({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div dir="ltr" className="relative w-20 h-20">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart cx="50%" cy="50%" innerRadius="65%" outerRadius="100%"
          data={[{ value: pct, fill: color }]} startAngle={90} endAngle={-270}>
          <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
          <RadialBar background={{ fill: "var(--muted)" }} dataKey="value" cornerRadius={6} angleAxisId={0} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-lg font-bold tabular-nums" style={{ color }}>{value}</span>
      </div>
    </div>
  );
}

function KpiCard({
  label, value, unit = "", sub, icon: Icon, color, trend, benchmark, aiTip, actionLabel, actionHref
}: {
  label: string; value: number | string; unit?: string; sub?: string;
  icon: React.ElementType; color: string; trend?: "up" | "down" | "flat";
  benchmark?: string; aiTip?: string; actionLabel?: string; actionHref?: string;
}) {
  const { t } = useI18n();
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const trendColor = trend === "up" ? "text-emerald-400" : trend === "down" ? "text-red-400" : "text-muted-foreground";
  return (
    <Card className="flex flex-col gap-0 overflow-hidden">
      <CardContent className="p-4 pb-3 flex-1">
        <div className="flex items-start justify-between mb-3">
          <div className={`p-2 rounded-lg`} style={{ background: `${color}18` }}>
            <Icon className="w-4 h-4" style={{ color }} />
          </div>
          {trend && (
            <div className={`flex items-center gap-0.5 text-xs ${trendColor}`}>
              <TrendIcon className="w-3 h-3" />
              <span>{t("sme_kpi_trend_12m")}</span>
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold tabular-nums" style={{ color }}>{value}</span>
          {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
        </div>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        {benchmark && (
          <p className="text-xs text-muted-foreground/70 mt-1.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 flex-shrink-0" />
            {t("sme_kpi_industry_avg")} {benchmark}
          </p>
        )}
        {aiTip && (
          <div className="mt-2.5 p-2 rounded-md bg-muted/40 border border-border/50">
            <p className="text-[11px] text-muted-foreground leading-relaxed">{aiTip}</p>
          </div>
        )}
      </CardContent>
      {actionLabel && actionHref && (
        <div className="border-t border-border/50 px-4 py-2">
          {actionHref.startsWith("#") ? (
            <a href={actionHref}>
              <button className="flex items-center gap-1 text-xs font-medium hover:text-primary transition-colors" style={{ color }}>
                {actionLabel} <ChevronRight className="w-3 h-3 rtl:rotate-180" />
              </button>
            </a>
          ) : (
            <Link href={actionHref}>
              <button className="flex items-center gap-1 text-xs font-medium hover:text-primary transition-colors" style={{ color }}>
                {actionLabel} <ChevronRight className="w-3 h-3 rtl:rotate-180" />
              </button>
            </Link>
          )}
        </div>
      )}
    </Card>
  );
}

function ActionLink({ href, children }: { href: string; children: React.ReactNode }) {
  if (href.startsWith("#")) return <a href={href}>{children}</a>;
  return <Link href={href}>{children}</Link>;
}

export default function SmeDashboard() {
  const { t } = useI18n();
  const COMPANY_ID = useMyCompanyId();
  const { data: company } = useGetCompany(COMPANY_ID, {
    query: { queryKey: getGetCompanyQueryKey(COMPANY_ID) }
  });
  const { data: summary } = useGetCompanySummary(COMPANY_ID, {
    query: { queryKey: getGetCompanySummaryQueryKey(COMPANY_ID) }
  });
  const { data: fi } = useGetFinancialIdentity(COMPANY_ID, {
    query: { queryKey: getGetFinancialIdentityQueryKey(COMPANY_ID) }
  });
  const { data: esg } = useGetEsgAssessment(COMPANY_ID, {
    query: { queryKey: getGetEsgAssessmentQueryKey(COMPANY_ID) }
  });
  const { data: carbon } = useGetCarbonAccounting(COMPANY_ID, {
    query: { queryKey: getGetCarbonAccountingQueryKey(COMPANY_ID) }
  });
  const { data: applications } = useListApplications({}, {
    query: {
      queryKey: getListApplicationsQueryKey({}),
      refetchInterval: 15000,
      refetchOnWindowFocus: true,
    }
  });
  const { data: opportunities } = useListOpportunities({}, {
    query: { queryKey: getListOpportunitiesQueryKey({}) }
  });
  const { data: matched } = useGetMatchedOpportunities(COMPANY_ID, {
    query: { enabled: COMPANY_ID != null, queryKey: getGetMatchedOpportunitiesQueryKey(COMPANY_ID) }
  });

  const myApps = (applications ?? []).filter(a => a.companyId === COMPANY_ID);
  const activeApps = myApps.filter(a => ["submitted", "under_review"].includes(a.status)).length;
  const pendingOps = matched?.length ?? (opportunities ?? []).filter(o => o.status.toLowerCase() === "active").length;

  const financialScore = summary?.financialIdentityScore ?? fi?.overallScore ?? 0;
  const fundingReadiness = summary?.fundingReadinessScore ?? 0;
  const esgScore = summary?.esgScore ?? esg?.overallScore ?? 0;
  const carbonFootprint = summary?.carbonFootprint ?? carbon?.totalEmissions ?? 0;
  const creditScore = fi?.creditScore ?? 0;
  const verificationPct = summary?.verificationProgress ?? 0;

  const dims = fi ? [
    { key: "sme_dim_liquidity" as const, score: fi.liquidityScore },
    { key: "sme_dim_solvency" as const, score: fi.solvencyScore },
    { key: "sme_dim_profitability" as const, score: fi.profitabilityScore },
    { key: "sme_dim_risk" as const, score: fi.riskScore },
  ] : [];
  const weakest = dims.length ? dims.reduce((a, b) => (b.score < a.score ? b : a)) : null;
  const weakestTip = weakest
    ? t("sme_tip_financial_weakest").replace("{dim}", t(weakest.key)).replace("{n}", weakest.score.toFixed(0))
    : null;

  const actionItems: { priority: "high" | "medium" | "low"; label: string; desc: string; href: string; icon: React.ElementType }[] = [
    ...(verificationPct < 100 ? [{
      priority: "high" as const, label: t("sme_dash_action_kyb"),
      desc: t("sme_dash_action_kyb_desc"),
      href: "/sme/kyb", icon: Shield
    }] : []),
    ...(fundingReadiness < 85 ? [{
      priority: "high" as const, label: t("sme_dash_action_readiness"),
      desc: t("sme_dash_action_readiness_desc").replace("{n}", fundingReadiness.toFixed(0)),
      href: "#readiness", icon: Target
    }] : []),
    ...(esgScore < 75 ? [{
      priority: "medium" as const, label: t("sme_action_complete_esg"),
      desc: t("sme_dash_action_esg_desc").replace("{n}", esgScore.toFixed(0)),
      href: `/companies/${COMPANY_ID}`, icon: Leaf
    }] : []),
    {
      priority: "low" as const, label: t("sme_dash_action_matches"),
      desc: t("sme_dash_action_matches_desc").replace("{n}", String(pendingOps)),
      href: "/sme/applications?tab=matches", icon: Star
    },
  ];

  const stageStatus = (done: boolean, active: boolean): StageStatus =>
    done ? "done" : active ? "active" : "pending";

  const journey = [
    {
      icon: Shield,
      title: t("sme_kpi_verification"),
      meta: `${verificationPct}%`,
      status: stageStatus(verificationPct === 100, verificationPct < 100),
      href: "/sme/kyb",
    },
    {
      icon: TrendingUp,
      title: t("sme_kpi_financial_identity"),
      meta: `${financialScore.toFixed(0)}/100`,
      status: stageStatus(financialScore >= 70, verificationPct === 100 && financialScore < 70),
      href: `/companies/${COMPANY_ID}`,
    },
    {
      icon: Star,
      title: t("sme_kpi_opportunities"),
      meta: String(pendingOps),
      status: stageStatus(pendingOps > 0 && myApps.length > 0, pendingOps > 0 && myApps.length === 0),
      href: "/marketplace",
    },
    {
      icon: FileText,
      title: t("sme_kpi_active_apps"),
      meta: String(activeApps),
      status: stageStatus(false, activeApps > 0),
      href: "/sme/applications",
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        kicker={company ? `${company.industry} · ${(company as any).governorate ?? company.country}` : undefined}
        title={company ? company.name : <Skeleton className="h-8 w-64" />}
        sub={
          company ? (
            <span className={`inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full font-medium ${
              company.status === "verified" ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-400"
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${company.status === "verified" ? "bg-emerald-400" : "bg-gold"}`} />
              {company.status === "verified" ? statusLabel(t, "verified") : t("sme_dash_pending_verification")}
            </span>
          ) : undefined
        }
        actions={
          <>
            <Link href="/sme/applications?tab=matches">
              <Button size="sm" className="gap-1.5">
                <Star className="w-3.5 h-3.5" /> {t("sme_dash_find_funding")}
              </Button>
            </Link>
            <Link href={`/companies/${COMPANY_ID}`}>
              <Button size="sm" variant="outline" className="gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> {t("sme_dash_my_profile")}
              </Button>
            </Link>
          </>
        }
      />

      <PipelineSteps steps={journey} />

      {actionItems.length > 0 && (
        <div className="rounded-2xl border border-gold/25 bg-amber-500/5 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-amber-400">{t("sme_dash_recommended_actions")}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {actionItems.map((item, i) => (
              <ActionLink key={i} href={item.href}>
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-background/60 border border-border/50 hover:border-amber-500/30 hover:bg-muted/20 transition-all cursor-pointer">
                  <div className={`p-1.5 rounded-md flex-shrink-0 mt-0.5 ${
                    item.priority === "high" ? "bg-red-500/10" :
                    item.priority === "medium" ? "bg-amber-500/10" : "bg-blue-500/10"
                  }`}>
                    <item.icon className={`w-3.5 h-3.5 ${
                      item.priority === "high" ? "text-red-400" :
                      item.priority === "medium" ? "text-amber-400" : "text-blue-400"
                    }`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground leading-tight">{item.label}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </ActionLink>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label={t("sme_kpi_readiness")}
          value={fundingReadiness.toFixed(0)}
          unit="/100"
          icon={Target}
          color="#0F5132"
          aiTip={t("sme_tip_readiness")}
          actionLabel={t("sme_kpi_action_readiness")}
          actionHref="#readiness"
        />
        <KpiCard
          label={t("sme_kpi_financial_identity")}
          value={financialScore.toFixed(0)}
          unit="/100"
          icon={TrendingUp}
          color="#0A0C10"
          aiTip={weakestTip ?? t("sme_tip_financial")}
          actionLabel={t("sme_kpi_action_financial")}
          actionHref={`/companies/${COMPANY_ID}`}
        />
        <KpiCard
          label={t("sme_kpi_credit")}
          value={creditScore.toFixed(0)}
          unit="/100"
          icon={Shield}
          color="#C9A24B"
          aiTip={fi && fi.debtRatio != null && fi.debtRatio <= 0.4 ? t("sme_tip_credit_stable") : t("sme_tip_credit")}
          actionLabel={t("sme_kpi_action_credit")}
          actionHref={`/companies/${COMPANY_ID}`}
        />
        <KpiCard
          label={t("sme_kpi_esg")}
          value={esgScore.toFixed(0)}
          unit="/100"
          icon={Leaf}
          color="#2A2E37"
          aiTip={t("sme_tip_esg")}
          actionLabel={t("sme_kpi_action_esg")}
          actionHref={`/companies/${COMPANY_ID}`}
        />
        <KpiCard
          label={t("sme_kpi_carbon")}
          value={carbonFootprint.toFixed(1)}
          unit=" tCO2e"
          sub={t("sme_kpi_carbon_sub")}
          icon={Leaf}
          color="#16603C"
          aiTip={t("sme_tip_carbon")}
          actionLabel={t("sme_kpi_action_carbon")}
          actionHref={`/companies/${COMPANY_ID}`}
        />
        <KpiCard
          label={t("sme_kpi_verification")}
          value={verificationPct}
          unit="%"
          sub={company?.status === "verified" ? t("sme_kpi_verification_sub_done") : t("sme_kpi_verification_sub_pending")}
          icon={CheckCircle2}
          color={verificationPct === 100 ? "#0F5132" : "#C9A24B"}
          trend={verificationPct === 100 ? "flat" : "up"}
          aiTip={verificationPct < 100 ? t("sme_tip_verification_pending") : t("sme_tip_verification_done")}
          actionLabel={t("sme_kpi_action_verification")}
          actionHref="/sme/kyb"
        />
        <KpiCard
          label={t("sme_kpi_active_apps")}
          value={activeApps}
          sub={t("sme_kpi_apps_sub")}
          icon={FileText}
          color="#565D6B"
          aiTip={activeApps === 0 ? t("sme_tip_apps_none") : t("sme_tip_apps_active").replace("{n}", String(activeApps))}
          actionLabel={t("sme_kpi_action_apps")}
          actionHref="/sme/applications"
        />
        <KpiCard
          label={t("sme_kpi_opportunities")}
          value={pendingOps}
          sub={t("sme_kpi_opps_sub")}
          icon={Star}
          color="#8A6D28"
          aiTip={t("sme_tip_opportunities").replace("{n}", String(pendingOps))}
          actionLabel={t("sme_kpi_action_marketplace")}
          actionHref="/marketplace"
        />
      </div>

      <Reveal className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">{t("sme_dash_financial_health")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: t("sme_kpi_financial_identity"), value: Math.round(financialScore), color: "#0A0C10" },
              { label: t("sme_dash_esg_performance"), value: Math.round(esgScore), color: "#2A2E37" },
              { label: t("sme_kpi_readiness"), value: Math.round(fundingReadiness), color: "#0F5132" },
              { label: t("sme_dash_credit_score"), value: Math.round(creditScore), color: "#C9A24B" },
            ].map(item => (
              <ProgressRail key={item.label} label={item.label} value={item.value} />
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">{t("sme_kpi_action_apps")}</CardTitle>
            <Link href="/sme/applications">
              <Button variant="ghost" size="sm" className="gap-1 text-xs h-7">{t("sme_dash_view_all")} <ArrowRight className="w-3 h-3 rtl:rotate-180" /></Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {myApps.length === 0 ? (
              <div className="py-10 flex flex-col items-center text-muted-foreground">
                <FileText className="w-7 h-7 mb-2 opacity-30" />
                <p className="text-sm">{t("sme_dash_no_apps")}</p>
                <Link href="/sme/applications?tab=matches">
                  <Button size="sm" className="mt-3">{t("sme_dash_find_opportunities")}</Button>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {myApps.slice(0, 4).map(app => (
                  <Link key={app.id} href={`/applications/${app.id}`}>
                    <div className="flex items-center gap-3 px-5 py-3 hover:bg-muted/20 transition-colors cursor-pointer">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        app.status === "approved" || app.status === "disbursed" ? "bg-emerald-400" :
                        app.status === "under_review" ? "bg-purple-400" :
                        app.status === "submitted" ? "bg-blue-400" :
                        app.status === "rejected" ? "bg-red-400" : "bg-muted-foreground"
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{app.opportunityTitle}</p>
                        <p className="text-xs text-muted-foreground">JOD {app.requestedAmount.toLocaleString()} · {app.type}</p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded border ${
                        app.status === "approved" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" :
                        app.status === "under_review" ? "bg-purple-500/10 text-purple-400 border-purple-500/30" :
                        app.status === "submitted" ? "bg-blue-500/10 text-blue-400 border-blue-500/30" :
                        app.status === "rejected" ? "bg-red-500/10 text-red-400 border-red-500/30" :
                        "bg-muted text-muted-foreground border-border"
                      }`}>{statusLabel(t, app.status)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </Reveal>

      <ReadinessBreakdown />
    </div>
  );
}
