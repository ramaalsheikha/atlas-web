import { Link } from "wouter";
import {
  useBankDashboard, getBankDashboardQueryKey,
  useListApplications, getListApplicationsQueryKey,
} from "@/api";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/pipeline";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, Cell, PieChart, Pie
} from "recharts";
import {
  Briefcase, CheckCircle2, Clock, TrendingUp, Shield,
  Building2, AlertTriangle, ArrowRight
} from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  approved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  disbursed: "bg-teal-500/15 text-teal-400 border-teal-500/30",
  submitted: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  under_review: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  rejected: "bg-red-500/15 text-red-400 border-red-500/30",
  draft: "bg-muted text-muted-foreground border-border",
};

const STATUS_CHART_COLORS: Record<string, string> = {
  draft: "var(--chart-4)",
  submitted: "var(--chart-5)",
  under_review: "var(--chart-2)",
  approved: "var(--chart-3)",
  disbursed: "var(--chart-3)",
  rejected: "var(--chart-1)",
};

const RISK_COLORS: Record<string, string> = {
  low: "var(--chart-3)",
  medium: "var(--chart-2)",
  high: "var(--chart-1)",
};

function KpiCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; color: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">{label}</p>
          <p className={`text-3xl font-bold tabular-nums ${color}`}>{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
        </div>
        <div className={`p-2.5 rounded-xl ${color.replace("text-", "bg-").replace("400", "500/10")}`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
      </div>
    </Card>
  );
}

export default function BankDashboard() {
  const { t } = useI18n();
  const { data: dashboard, isLoading, isError } = useBankDashboard({
    query: { queryKey: getBankDashboardQueryKey() }
  });
  const { data: applications } = useListApplications({}, {
    query: { queryKey: getListApplicationsQueryKey({}) }
  });

  const pending = (applications ?? []).filter(a => a.status === "under_review" || a.status === "submitted");

  if (isError) {
    return (
      <Card className="flex items-center justify-center py-16">
        <div className="text-center text-muted-foreground">
          <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Could not load the bank dashboard. Please try again.</p>
        </div>
      </Card>
    );
  }

  const statusDistData = (dashboard?.statusBreakdown ?? [])
    .filter(s => s.count > 0)
    .map(s => ({
      name: s.status.replace("_", " "),
      value: s.count,
      color: STATUS_CHART_COLORS[s.status] ?? "var(--chart-4)",
    }));

  return (
    <div className="space-y-6">
      <PageHeader title={t("org_bank_dashboard_title")} sub={t("org_bank_dashboard_subtitle")} />

      {isLoading || !dashboard ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard label="Active Programmes" value={dashboard.activeProgrammesCount} icon={Briefcase} color="text-blue-400" sub="Funding opportunities" />
          <KpiCard label="Pending Reviews" value={dashboard.pendingReviewCount} icon={Clock} color="text-amber-400" sub="Awaiting decision" />
          <KpiCard label="Approval Rate" value={`${(dashboard.approvalRate * 100).toFixed(0)}%`} icon={CheckCircle2} color="text-emerald-400" sub="Approved applications" />
          <KpiCard label="Applied Companies" value={dashboard.riskDistribution.reduce((s, b) => s + b.count, 0)} icon={Shield} color="text-purple-400" sub="With active applications" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Pending Applications</h2>
            <Link href="/bank/applications">
              <Button variant="ghost" size="sm" className="gap-1 text-xs">
                View all <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
          <Card>
            <CardContent className="p-0">
              {pending.length === 0 ? (
                <div className="flex flex-col items-center py-12 text-muted-foreground">
                  <CheckCircle2 className="w-8 h-8 mb-2 opacity-30" />
                  <p className="text-sm">No pending applications</p>
                </div>
              ) : (
                <div className="divide-y divide-border/50">
                  {pending.slice(0, 6).map(app => (
                    <Link key={app.id} href={`/bank/applications/${app.id}`}>
                      <div className="flex items-center justify-between px-5 py-3.5 hover:bg-muted/20 transition-colors cursor-pointer">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                            <Building2 className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">{app.opportunityTitle ?? `Opportunity #${app.opportunityId}`}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {app.companyName ?? `Company #${app.companyId}`} · {app.type} · {app.currency} {app.requestedAmount.toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {app.aiRiskScore != null && (
                            <span className={`text-xs font-mono ${app.aiRiskScore >= 70 ? "text-emerald-400" : app.aiRiskScore >= 40 ? "text-amber-400" : "text-red-400"}`}>
                              AI {app.aiRiskScore.toFixed(0)}
                            </span>
                          )}
                          <span className={`text-xs px-2 py-0.5 rounded border ${STATUS_COLORS[app.status]}`}>
                            {app.status.replace("_", " ")}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Application Status</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-[180px]" />
              ) : statusDistData.length === 0 ? (
                <p className="text-xs text-muted-foreground py-8 text-center">No applications yet</p>
              ) : (
                <>
                  <div className="h-[140px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={statusDistData} cx="50%" cy="50%" innerRadius={40} outerRadius={60}
                          dataKey="value" paddingAngle={3}>
                          {statusDistData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <RechartsTooltip contentStyle={{ backgroundColor: "var(--popover)", borderColor: "var(--border)", borderRadius: "8px", fontSize: "12px" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-1.5 mt-1">
                    {statusDistData.map(d => (
                      <div key={d.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                          <span className="text-muted-foreground capitalize">{d.name}</span>
                        </div>
                        <span className="font-semibold tabular-nums">{d.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Portfolio Risk Distribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {isLoading ? (
                [1,2,3].map(i => <Skeleton key={i} className="h-8" />)
              ) : (dashboard?.riskDistribution ?? []).length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">No portfolio data</p>
              ) : (dashboard?.riskDistribution ?? []).map(b => (
                <div key={b.level} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground capitalize">{b.level} Risk ({b.range})</span>
                    <span className="font-semibold" style={{ color: RISK_COLORS[b.level] ?? "var(--chart-4)" }}>{b.count} Companies</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div className="h-1.5 rounded-full" style={{ background: RISK_COLORS[b.level] ?? "var(--chart-4)", width: `${b.pct}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="p-4 space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Quick Actions</p>
            <Link href="/bank/sme-discovery">
              <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-xs">
                <TrendingUp className="w-3.5 h-3.5 text-primary" />
                Discover Companies
              </Button>
            </Link>
            <Link href="/bank/applications">
              <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-xs mt-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Review Queue ({dashboard?.pendingReviewCount ?? 0})
              </Button>
            </Link>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Company Financial Rating Distribution</CardTitle>
          <CardDescription>Portfolio health overview</CardDescription>
        </CardHeader>
        <CardContent className="h-[200px]">
          {isLoading ? (
            <Skeleton className="h-full" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboard?.scoreDistribution ?? []} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="range" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: "var(--popover)", borderColor: "var(--border)", borderRadius: "8px" }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} name="Companies" fill="var(--chart-2)" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
