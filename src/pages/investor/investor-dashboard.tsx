import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useInvestorDashboard, getInvestorDashboardQueryKey,
  useAddPipelineEntry, getInvestorPipelineQueryKey,
} from "@/api";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Star, ChevronRight, Brain, Layers, AlertTriangle,
  Eye, ArrowRight, Plus, Check,
} from "lucide-react";

const STAGE_META: Record<string, { label: string; color: string }> = {
  discovered: { label: "Discovered", color: "var(--chart-4)" },
  shortlisted: { label: "Shortlisted", color: "var(--chart-5)" },
  due_diligence: { label: "Due Diligence", color: "var(--chart-1)" },
  committee: { label: "Committee", color: "var(--chart-2)" },
  negotiation: { label: "Negotiation", color: "var(--chart-2)" },
  invested: { label: "Invested", color: "var(--chart-3)" },
};

function KpiCard({ label, value, sub, color = "text-foreground" }: {
  label: string; value: string; sub?: string; color?: string;
}) {
  return (
    <Card>
      <CardContent className="p-4 space-y-2">
        <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
        <p className={`text-2xl font-bold tabular-nums ${color}`}>{value}</p>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </CardContent>
    </Card>
  );
}

export default function InvestorDashboard() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const { data: dashboard, isLoading, isError } = useInvestorDashboard({
    query: { queryKey: getInvestorDashboardQueryKey() }
  });
  const addToPipeline = useAddPipelineEntry();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-96" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (isError || !dashboard) {
    return (
      <Card className="flex items-center justify-center py-16">
        <div className="text-center text-muted-foreground">
          <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Could not load the investor dashboard. Please try again.</p>
        </div>
      </Card>
    );
  }

  const pipelineTotal = dashboard.pipelineValueByStage.reduce((s, x) => s + x.count, 0);
  const pipelineValue = dashboard.pipelineValueByStage.reduce((s, x) => s + x.value, 0);
  const maxStageCount = Math.max(1, ...dashboard.pipelineValueByStage.map(s => s.count));

  function handleAdd(companyId: number) {
    addToPipeline.mutate({ data: { companyId } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getInvestorPipelineQueryKey() });
        queryClient.invalidateQueries({ queryKey: getInvestorDashboardQueryKey() });
      },
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("org_investor_dashboard_title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("org_investor_dashboard_subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/investor/copilot">
            <Button size="sm" className="gap-1.5"><Brain className="w-3.5 h-3.5" />AI Copilot</Button>
          </Link>
          <Link href="/investor/pipeline">
            <Button size="sm" variant="outline" className="gap-1.5"><Layers className="w-3.5 h-3.5" />Pipeline</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard label="Companies Matched" value={String(dashboard.matchedCount)} sub="Verified companies on platform" color="text-primary" />
        <KpiCard label="Pipeline Companies" value={String(pipelineTotal)} sub="Across all stages" color="text-indigo-400" />
        <KpiCard label="Pipeline Value" value={`JOD ${(pipelineValue / 1000).toFixed(0)}K`} sub="Estimated deal value" />
        <KpiCard label="Portfolio" value={`${dashboard.portfolioCount} · JOD ${(dashboard.portfolioValue / 1000).toFixed(0)}K`} sub="Invested companies & value" color="text-emerald-400" />
        <KpiCard label="Avg ESG" value={`${dashboard.avgEsgScore.toFixed(0)}/100`} sub="Pipeline average" color="text-teal-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Investment Pipeline</CardTitle>
            <Link href="/investor/pipeline">
              <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">View <ChevronRight className="w-3 h-3" /></Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5 pb-5">
            {dashboard.pipelineValueByStage.length === 0 ? (
              <p className="text-xs text-muted-foreground py-6 text-center">Your pipeline is empty — add companies from the top picks.</p>
            ) : dashboard.pipelineValueByStage.map(s => {
              const meta = STAGE_META[s.stage] ?? { label: s.stage, color: "var(--chart-4)" };
              return (
                <div key={s.stage} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{meta.label}</span>
                    <span className="font-medium">{s.count} · JOD {(s.value / 1000).toFixed(0)}K</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted">
                    <div className="h-2 rounded-full transition-all" style={{ background: meta.color, width: `${(s.count / maxStageCount) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-400" />AI Top Picks
            </CardTitle>
            <Link href="/companies">
              <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">All Companies <ArrowRight className="w-3 h-3" /></Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {dashboard.topPicks.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground text-sm">No ranked companies yet</div>
            ) : (
              <div className="divide-y divide-border/40">
                {dashboard.topPicks.map((c, i) => (
                  <div key={c.companyId} className="flex items-center gap-3 px-5 py-3 hover:bg-muted/20 transition-colors">
                    <span className="text-xs text-muted-foreground w-4 tabular-nums">{i + 1}</span>
                    <div className="w-7 h-7 rounded bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {c.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{c.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {c.industry} · {c.governorate}
                        {c.reasons.length > 0 && <span className="text-muted-foreground/60"> · {c.reasons[0]}</span>}
                      </p>
                    </div>
                    <div className="hidden md:flex items-center gap-3 text-xs">
                      <div className="text-center">
                        <p className="font-semibold text-indigo-400">{c.financialIdentityScore.toFixed(0)}</p>
                        <p className="text-muted-foreground/60">FI</p>
                      </div>
                      <div className="text-center">
                        <p className="font-semibold text-teal-400">{c.esgScore.toFixed(0)}</p>
                        <p className="text-muted-foreground/60">ESG</p>
                      </div>
                    </div>
                    <div className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${
                      c.matchScore >= 85 ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/5" :
                      c.matchScore >= 75 ? "border-amber-500/30 text-amber-400 bg-amber-500/5" :
                      "border-border text-muted-foreground"
                    }`}>{Math.round(c.matchScore)}%</div>
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="ghost" className="h-7 px-2 gap-1 text-[10px]"
                        disabled={addToPipeline.isPending}
                        onClick={() => handleAdd(c.companyId)}>
                        {addToPipeline.isSuccess && addToPipeline.variables?.data.companyId === c.companyId
                          ? <Check className="w-3.5 h-3.5 text-emerald-400" />
                          : <Plus className="w-3.5 h-3.5 text-primary" />}
                        Pipeline
                      </Button>
                      <Link href={`/investor/copilot?company=${c.companyId}`}>
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0"><Brain className="w-3.5 h-3.5 text-primary" /></Button>
                      </Link>
                      <Link href={`/companies/${c.companyId}`}>
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0"><Eye className="w-3.5 h-3.5" /></Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
