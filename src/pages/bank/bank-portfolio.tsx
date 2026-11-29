import { Link } from "wouter";
import { useBankPortfolio, getBankPortfolioQueryKey } from "@/api";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, ChevronRight, Layers } from "lucide-react";
import { PageHeader } from "@/components/pipeline";

const RISK_COLORS: Record<string, string> = {
  low: "var(--chart-3)",
  medium: "var(--chart-2)",
  high: "var(--chart-1)",
};

function KpiCard({ label, value, sub, color = "text-foreground" }: {
  label: string; value: string; sub?: string; color?: string;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5">{label}</p>
        <p className={`text-2xl font-bold tabular-nums ${color}`}>{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </CardContent>
    </Card>
  );
}

export default function BankPortfolio() {
  const { t } = useI18n();
  const { data: portfolio, isLoading, isError } = useBankPortfolio({
    query: { queryKey: getBankPortfolioQueryKey() }
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (isError || !portfolio) {
    return (
      <Card className="flex items-center justify-center py-16">
        <div className="text-center text-muted-foreground">
          <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Could not load the portfolio. Please try again.</p>
        </div>
      </Card>
    );
  }

  const companyCount = portfolio.companies.length;

  return (
    <div className="space-y-6">
      <PageHeader title={t("org_bank_portfolio_title")} sub={t("org_bank_portfolio_subtitle")} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Portfolio Outstanding" value={`JOD ${(portfolio.totalApprovedAmount / 1000).toFixed(0)}K`} sub="Approved & disbursed" color="text-primary" />
        <KpiCard label="Total Financing Requested" value={`JOD ${(portfolio.totalRequestedAmount / 1000).toFixed(0)}K`} sub="All applications" />
        <KpiCard label="Approval Rate" value={`${(portfolio.approvalRate * 100).toFixed(0)}%`} sub="All-time" color={portfolio.approvalRate >= 0.5 ? "text-emerald-400" : "text-amber-400"} />
        <KpiCard label="Active Companies" value={String(portfolio.activeSmes)} sub="With applications" />
        <KpiCard label="Avg Financial Identity" value={`${portfolio.avgFinancialScore.toFixed(0)}/100`} sub="Portfolio average" color="text-indigo-400" />
        <KpiCard label="Avg ESG" value={`${portfolio.avgEsgScore.toFixed(0)}/100`} sub="Portfolio average" color="text-teal-400" />
        <KpiCard label="Avg Funding Readiness" value={`${portfolio.avgReadinessScore.toFixed(0)}/100`} sub="Portfolio average" color="text-emerald-400" />
        <KpiCard label="Portfolio Companies" value={String(companyCount)} sub="In portfolio table" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Portfolio Risk Distribution</CardTitle></CardHeader>
          <CardContent className="space-y-3 pb-5">
            {portfolio.riskDistribution.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">No portfolio data yet</p>
            ) : portfolio.riskDistribution.map(r => (
              <div key={r.level} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground capitalize">{r.level} Risk ({r.range})</span>
                  <span className="font-medium">{r.count} Companies ({r.pct.toFixed(0)}%)</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div className="h-2 rounded-full" style={{ background: RISK_COLORS[r.level] ?? "var(--chart-4)", width: `${r.pct}%` }} />
                </div>
              </div>
            ))}
            <div className="pt-2 border-t border-border/50 text-xs text-muted-foreground">
              Based on Financial Identity thresholds
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Latest Applications by Company</CardTitle>
            <Link href="/bank/applications">
              <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">View all <ChevronRight className="w-3 h-3" /></Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {companyCount === 0 ? (
              <div className="flex flex-col items-center py-10 text-muted-foreground">
                <Layers className="w-8 h-8 mb-2 opacity-30" />
                <p className="text-sm">No applications in the portfolio yet</p>
              </div>
            ) : (
              <div className="divide-y divide-border/40">
                {portfolio.companies.slice(0, 6).map(c => (
                  <div key={c.id} className="px-5 py-2.5 flex items-center gap-3">
                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      c.applicationStatus === "approved" || c.applicationStatus === "disbursed" ? "bg-emerald-400" :
                      c.applicationStatus === "under_review" ? "bg-purple-400" :
                      c.applicationStatus === "submitted" ? "bg-blue-400" :
                      c.applicationStatus === "rejected" ? "bg-red-400" : "bg-muted-foreground"
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{c.name}</p>
                      <p className="text-[11px] text-muted-foreground">JOD {c.requestedAmount.toLocaleString()} requested{c.approvedAmount > 0 ? ` · JOD ${c.approvedAmount.toLocaleString()} approved` : ""}</p>
                    </div>
                    {c.applicationStatus && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded border ${
                        c.applicationStatus === "approved" || c.applicationStatus === "disbursed" ? "border-emerald-500/30 text-emerald-400" :
                        c.applicationStatus === "under_review" ? "border-purple-500/30 text-purple-400" :
                        c.applicationStatus === "submitted" ? "border-blue-500/30 text-blue-400" :
                        c.applicationStatus === "rejected" ? "border-red-500/30 text-red-400" :
                        "border-border text-muted-foreground"
                      }`}>{c.applicationStatus.replace("_", " ")}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <CardTitle className="text-sm">Company Portfolio — Applied Companies</CardTitle>
          <Link href="/bank/sme-discovery">
            <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">Company Discovery <ChevronRight className="w-3 h-3" /></Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {companyCount === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">No companies in the portfolio yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left px-5 py-3 text-muted-foreground font-medium">Company</th>
                    <th className="text-left px-3 py-3 text-muted-foreground font-medium">Industry</th>
                    <th className="text-center px-3 py-3 text-muted-foreground font-medium">Fin. ID</th>
                    <th className="text-center px-3 py-3 text-muted-foreground font-medium">ESG</th>
                    <th className="text-center px-3 py-3 text-muted-foreground font-medium">Readiness</th>
                    <th className="text-center px-3 py-3 text-muted-foreground font-medium">Risk</th>
                    <th className="text-right px-3 py-3 text-muted-foreground font-medium">Requested</th>
                    <th className="text-right px-3 py-3 text-muted-foreground font-medium">Approved</th>
                    <th className="text-center px-3 py-3 text-muted-foreground font-medium">Status</th>
                    <th className="px-3 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {portfolio.companies.map(c => (
                    <tr key={c.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                            {c.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{c.name}</p>
                            <p className="text-[10px] text-muted-foreground">{c.governorate}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-muted-foreground">{c.industry}</td>
                      <td className="px-3 py-3 text-center">
                        <span className={`font-semibold ${c.financialIdentityScore >= 75 ? "text-emerald-400" : c.financialIdentityScore >= 55 ? "text-amber-400" : "text-red-400"}`}>
                          {c.financialIdentityScore.toFixed(0)}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className={`font-semibold ${c.esgScore >= 75 ? "text-teal-400" : c.esgScore >= 55 ? "text-amber-400" : "text-red-400"}`}>
                          {c.esgScore.toFixed(0)}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className={`font-semibold ${c.fundingReadinessScore >= 75 ? "text-emerald-400" : "text-amber-400"}`}>
                          {c.fundingReadinessScore.toFixed(0)}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className={`px-2 py-0.5 rounded border text-[10px] font-medium capitalize ${
                          c.riskCategory === "low" ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/5" :
                          c.riskCategory === "medium" ? "border-amber-500/30 text-amber-400 bg-amber-500/5" :
                          "border-red-500/30 text-red-400 bg-red-500/5"
                        }`}>{c.riskCategory}</span>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums">JOD {c.requestedAmount.toLocaleString()}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{c.approvedAmount > 0 ? `JOD ${c.approvedAmount.toLocaleString()}` : "—"}</td>
                      <td className="px-3 py-3 text-center">
                        {c.applicationStatus ? (
                          <span className={`text-[10px] px-2 py-0.5 rounded border ${
                            c.applicationStatus === "approved" || c.applicationStatus === "disbursed" ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/5" :
                            c.applicationStatus === "rejected" ? "border-red-500/30 text-red-400 bg-red-500/5" :
                            "border-amber-500/30 text-amber-400 bg-amber-500/5"
                          }`}>{c.applicationStatus.replace("_", " ")}</span>
                        ) : "—"}
                      </td>
                      <td className="px-3 py-3">
                        <Link href={`/companies/${c.id}`}>
                          <Button size="sm" variant="ghost" className="h-7 text-[10px] gap-1 text-primary hover:bg-primary/10">
                            Profile <ChevronRight className="w-3 h-3" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
