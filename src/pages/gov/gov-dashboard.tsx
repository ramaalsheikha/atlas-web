import { Link } from "wouter";
import {
  useGovDashboard, getGovDashboardQueryKey,
  useListApplications, getListApplicationsQueryKey,
} from "@/api";
import { useI18n } from "@/lib/i18n";
import { useRole } from "@/context/role-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/pipeline";
import {
  BarChart3, AlertTriangle, ChevronRight, MapPin,
  Briefcase, CheckCircle2, Clock, Target
} from "lucide-react";

const BAR_COLORS = ["var(--chart-3)", "var(--chart-1)", "var(--chart-2)", "var(--chart-4)", "var(--chart-5)", "var(--chart-2)"];

const PROGRAM_STATUS_STYLES: Record<string, string> = {
  published: "border-emerald-500/30 text-emerald-400",
  scheduled: "border-blue-500/30 text-blue-400",
  draft: "border-border text-muted-foreground",
  closed: "border-red-500/30 text-red-400",
};

function KpiCard({ label, value, sub, color = "text-foreground", icon: Icon }: {
  label: string; value: string; sub?: string; color?: string; icon: React.ElementType;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="p-1.5 rounded-lg bg-muted">
            <Icon className="w-3.5 h-3.5 text-muted-foreground" />
          </div>
        </div>
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
        <p className={`text-2xl font-bold tabular-nums ${color}`}>{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </CardContent>
    </Card>
  );
}

export default function GovDashboard() {
  const { t } = useI18n();
  const { providerLabel } = useRole();
  const { data: dashboard, isLoading, isError, refetch, isFetching } = useGovDashboard({
    query: {
      queryKey: getGovDashboardQueryKey(),
      refetchInterval: 15000,
      refetchOnWindowFocus: true,
    }
  });
  const { data: applications } = useListApplications({}, {
    query: {
      queryKey: getListApplicationsQueryKey({}),
      refetchInterval: 15000,
      refetchOnWindowFocus: true,
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-96" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (isError || !dashboard) {
    return (
      <Card className="flex items-center justify-center py-16">
        <div className="text-center text-muted-foreground">
          <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Could not load the government dashboard.</p>
          <Button size="sm" variant="outline" className="mt-3" onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? "Retrying…" : "Try again"}
          </Button>
        </div>
      </Card>
    );
  }

  const maxGovCount = Math.max(1, ...dashboard.byGovernorate.map(g => g.count));
  const sectorTotal = Math.max(1, dashboard.bySector.reduce((s, x) => s + x.count, 0));

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${providerLabel} Dashboard`}
        sub={t("org_gov_dashboard_subtitle")}
        actions={
          <>
            <Link href="/gov/impact">
              <Button size="sm" className="gap-1.5"><BarChart3 className="w-3.5 h-3.5" />Impact Dashboard</Button>
            </Link>
            <Link href="/gov/programs">
              <Button size="sm" variant="outline" className="gap-1.5"><Briefcase className="w-3.5 h-3.5" />Programmes</Button>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Active Programmes" value={String(dashboard.activeProgrammes)} sub="Published & open" color="text-primary" icon={Briefcase} />
        <KpiCard label="Open Applications" value={String(dashboard.openApplications)} sub="Awaiting review" color="text-amber-400" icon={Clock} />
        <KpiCard label="Approved Companies" value={String(dashboard.approvedSmes)} sub="Funded" color="text-emerald-400" icon={CheckCircle2} />
        <KpiCard label="Funding Distributed" value={`JOD ${(dashboard.fundingDistributed / 1000).toFixed(0)}K`} sub="Approved & disbursed" color="text-indigo-400" icon={Target} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-primary" />By Governorate</CardTitle>
            <Link href="/gov/impact">
              <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">Impact <ChevronRight className="w-3 h-3" /></Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5 pb-5">
            {dashboard.byGovernorate.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">No beneficiary data yet</p>
            ) : dashboard.byGovernorate.map((g, i) => (
              <div key={g.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">{g.name}</span>
                  <span className="font-medium">{g.count} Companies</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted">
                  <div className="h-1.5 rounded-full" style={{ background: BAR_COLORS[i % BAR_COLORS.length], width: `${(g.count / maxGovCount) * 100}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">By Sector</CardTitle></CardHeader>
          <CardContent className="space-y-2.5 pb-5">
            {dashboard.bySector.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">No sector data yet</p>
            ) : dashboard.bySector.map((s, i) => {
              const pct = Math.round((s.count / sectorTotal) * 100);
              return (
                <div key={s.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{s.name}</span>
                    <span className="font-medium">{s.count} Companies ({pct}%)</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted">
                    <div className="h-1.5 rounded-full" style={{ background: BAR_COLORS[i % BAR_COLORS.length], width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Recent Applications</CardTitle>
            <Link href="/bank/applications">
              <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">All <ChevronRight className="w-3 h-3" /></Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {(applications ?? []).length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-xs">No applications yet</div>
            ) : (
              <div className="divide-y divide-border/40">
                {(applications ?? []).slice(0, 6).map(app => (
                  <div key={app.id} className="px-5 py-2.5 flex items-center gap-3">
                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      app.status === "approved" || app.status === "disbursed" ? "bg-emerald-400" :
                      app.status === "under_review" ? "bg-purple-400" :
                      app.status === "submitted" ? "bg-blue-400" :
                      app.status === "rejected" ? "bg-red-400" : "bg-muted-foreground"
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{app.opportunityTitle}</p>
                      <p className="text-[11px] text-muted-foreground">JOD {app.requestedAmount.toLocaleString()} · {app.type}</p>
                    </div>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${
                      app.status === "approved" || app.status === "disbursed" ? "border-emerald-500/30 text-emerald-400" :
                      app.status === "under_review" ? "border-purple-500/30 text-purple-400" :
                      app.status === "submitted" ? "border-blue-500/30 text-blue-400" :
                      app.status === "rejected" ? "border-red-500/30 text-red-400" :
                      "border-border text-muted-foreground"
                    }`}>{app.status.replace("_", " ")}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Programme Performance</h2>
          <Link href="/gov/programs">
            <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">Manage Programmes <ChevronRight className="w-3 h-3" /></Button>
          </Link>
        </div>
        {dashboard.programmes.length === 0 ? (
          <Card className="flex flex-col items-center py-12 text-muted-foreground gap-2">
            <Briefcase className="w-8 h-8 opacity-30" />
            <p className="text-sm">No programmes yet</p>
            <Link href="/gov/programs/new">
              <Button size="sm" variant="outline" className="text-xs mt-1">Create your first programme</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {dashboard.programmes.slice(0, 6).map(prog => (
              <Link key={prog.id} href={`/gov/programs/new?id=${prog.id}`}>
                <Card className="hover:border-primary/30 transition-colors cursor-pointer h-full">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <p className="text-sm font-medium leading-tight flex-1 pr-2">{prog.name}</p>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded border flex-shrink-0 ${PROGRAM_STATUS_STYLES[prog.status] ?? "border-border text-muted-foreground"}`}>
                        {prog.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs mb-3">
                      <div>
                        <p className="font-semibold text-foreground">{prog.appliedCount}</p>
                        <p className="text-muted-foreground/70">Applied</p>
                      </div>
                      <div>
                        <p className="font-semibold text-emerald-400">{prog.approvedCount}</p>
                        <p className="text-muted-foreground/70">Approved</p>
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">JOD {(prog.maxBudget / 1000).toFixed(0)}K</p>
                        <p className="text-muted-foreground/70">Budget</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-muted-foreground">
                        <span>Budget utilization</span>
                        <span>{prog.budgetUtilization.toFixed(0)}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-muted">
                        <div className="h-1.5 rounded-full bg-primary" style={{ width: `${Math.min(100, prog.budgetUtilization)}%` }} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
