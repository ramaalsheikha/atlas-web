import { useGovImpact, getGovImpactQueryKey } from "@/api";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Users, Building2, Leaf, TrendingUp, MapPin, Star, Globe, AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/pipeline";

const SECTOR_COLORS = ["var(--chart-3)", "var(--chart-1)", "var(--chart-2)", "var(--chart-4)", "var(--chart-5)"];

function ImpactStat({ label, value, sub, color, icon: Icon }: {
  label: string; value: string; sub?: string; color: string; icon: React.ElementType;
}) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-muted">
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <div>
          <p className="text-2xl font-bold tabular-nums" style={{ color }}>{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
          {sub && <p className="text-[10px] text-muted-foreground/60">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export default function GovImpact() {
  const { t } = useI18n();
  const { data: impact, isLoading, isError, refetch, isFetching } = useGovImpact({
    query: { queryKey: getGovImpactQueryKey() }
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-96" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-20" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (isError || !impact) {
    return (
      <Card className="flex items-center justify-center py-16">
        <div className="text-center text-muted-foreground">
          <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Could not load impact data.</p>
          <Button size="sm" variant="outline" className="mt-3" onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? "Retrying…" : "Try again"}
          </Button>
        </div>
      </Card>
    );
  }

  const womenPct = impact.smesSupported > 0 ? Math.round((impact.womenLedCount / impact.smesSupported) * 100) : 0;
  const govBarData = impact.byGovernorate.map(g => ({ gov: g.governorate, funding: Math.round(g.funding / 1000) }));
  const sectorData = impact.sectorDistribution.map(s => ({ name: s.name, value: s.count }));
  const tooltipStyle = { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: 12 };

  return (
    <div className="space-y-6">
      <PageHeader title={t("org_gov_impact_title")} sub={t("org_gov_impact_subtitle")} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ImpactStat label="Total Companies Supported" value={String(impact.smesSupported)} sub="Funded beneficiaries" color="var(--chart-3)" icon={Building2} />
        <ImpactStat label="Funding Distributed" value={`JOD ${(impact.fundingDistributed / 1000).toFixed(0)}K`} sub="Across all programmes" color="var(--chart-1)" icon={Globe} />
        <ImpactStat label="Jobs Supported" value={String(impact.jobsSupported)} sub="Direct employment" color="var(--chart-2)" icon={Users} />
        <ImpactStat label="Avg ESG" value={`${impact.avgEsgScore.toFixed(0)}/100`} sub="Beneficiary average" color="var(--chart-4)" icon={Leaf} />
        <ImpactStat label="Women-led Companies" value={String(impact.womenLedCount)} sub={`${womenPct}% of beneficiaries`} color="var(--chart-2)" icon={Star} />
        <ImpactStat label="Youth-led Companies" value={String(impact.youthLedCount)} sub="Under 35 founders" color="var(--chart-5)" icon={TrendingUp} />
        <ImpactStat label="Governorates Reached" value={String(impact.governoratesReached)} sub="Out of 12 Jordan gov." color="var(--chart-1)" icon={MapPin} />
        <ImpactStat label="Carbon Trend Points" value={String(impact.carbonReductionTrend.length)} sub="Reporting periods" color="var(--chart-3)" icon={Leaf} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Funding by Governorate (JOD Thousands)</CardTitle></CardHeader>
          <CardContent>
            {govBarData.length === 0 ? (
              <p className="text-xs text-muted-foreground py-16 text-center">No governorate data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={govBarData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                  <XAxis dataKey="gov" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`JOD ${v}K`, "Funding"]} />
                  <Bar dataKey="funding" fill="var(--chart-3)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Companies by Sector</CardTitle></CardHeader>
          <CardContent>
            {sectorData.length === 0 ? (
              <p className="text-xs text-muted-foreground py-16 text-center">No sector data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={sectorData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name} (${value})`} labelLine={false} fontSize={10}>
                    {sectorData.map((_, i) => (
                      <Cell key={i} fill={SECTOR_COLORS[i % SECTOR_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Average ESG Trend</CardTitle></CardHeader>
          <CardContent>
            {impact.esgTrend.length === 0 ? (
              <p className="text-xs text-muted-foreground py-14 text-center">No ESG trend data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={impact.esgTrend} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                  <XAxis dataKey="period" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="value" name="Avg ESG" fill="var(--chart-4)" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Portfolio Carbon Footprint Trend (tCO2e)</CardTitle></CardHeader>
          <CardContent>
            {impact.carbonReductionTrend.length === 0 ? (
              <p className="text-xs text-muted-foreground py-14 text-center">No carbon trend data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={impact.carbonReductionTrend} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                  <XAxis dataKey="period" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="value" name="Emissions" fill="var(--chart-3)" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Impact by Governorate</CardTitle></CardHeader>
        <CardContent className="p-0">
          {impact.byGovernorate.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">No funded companies yet — impact data appears once applications are approved.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border/50">
                    {["Governorate", "Companies", "Funding (JOD)", "Jobs", "Women-led", "Youth-led"].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-muted-foreground font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {impact.byGovernorate.map(g => (
                    <tr key={g.governorate} className="hover:bg-muted/20 transition-colors">
                      <td className="px-5 py-3 flex items-center gap-2">
                        <MapPin className="w-3 h-3 text-primary" />{g.governorate}
                      </td>
                      <td className="px-5 py-3 font-medium">{g.smes}</td>
                      <td className="px-5 py-3 text-emerald-400 font-medium">JOD {g.funding.toLocaleString()}</td>
                      <td className="px-5 py-3">{g.jobs}</td>
                      <td className="px-5 py-3">{g.womenLed > 0 ? <span className="text-amber-400">{g.womenLed}</span> : <span className="text-muted-foreground">—</span>}</td>
                      <td className="px-5 py-3">{g.youthLed > 0 ? <span className="text-blue-400">{g.youthLed}</span> : <span className="text-muted-foreground">—</span>}</td>
                    </tr>
                  ))}
                  <tr className="border-t border-primary/20 bg-primary/5 font-semibold">
                    <td className="px-5 py-3 text-primary">Total</td>
                    <td className="px-5 py-3">{impact.byGovernorate.reduce((s, g) => s + g.smes, 0)}</td>
                    <td className="px-5 py-3 text-emerald-400">JOD {impact.byGovernorate.reduce((s, g) => s + g.funding, 0).toLocaleString()}</td>
                    <td className="px-5 py-3">{impact.byGovernorate.reduce((s, g) => s + g.jobs, 0)}</td>
                    <td className="px-5 py-3 text-amber-400">{impact.byGovernorate.reduce((s, g) => s + g.womenLed, 0)}</td>
                    <td className="px-5 py-3 text-blue-400">{impact.byGovernorate.reduce((s, g) => s + g.youthLed, 0)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
