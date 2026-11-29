import {
  useGetPlatformOverview, getGetPlatformOverviewQueryKey,
  useGetFundingTrends, getGetFundingTrendsQueryKey,
  useGetScoreDistribution, getGetScoreDistributionQueryKey,
  useGetEsgBenchmarks, getGetEsgBenchmarksQueryKey,
  useListApplications, getListApplicationsQueryKey,
} from "@/api";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, Legend,
} from "recharts";
import { TrendingUp, Users, DollarSign, Leaf, BarChart3, Clock, Gauge, Landmark, AlertTriangle, Inbox } from "lucide-react";
import { PageHeader } from "@/components/pipeline";

const MONTHS_AR: Record<string, string> = {
  Jan: "يناير", Feb: "فبراير", Mar: "مارس", Apr: "أبريل", May: "مايو", Jun: "يونيو",
  Jul: "يوليو", Aug: "أغسطس", Sep: "سبتمبر", Oct: "أكتوبر", Nov: "نوفمبر", Dec: "ديسمبر",
};

const tooltipStyle = {
  backgroundColor: "var(--popover)",
  borderColor: "var(--border)",
  borderRadius: "8px",
  color: "var(--foreground)",
} as const;

function formatJodCompact(value: number): string {
  if (value >= 1_000_000) return `JOD ${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `JOD ${(value / 1_000).toFixed(0)}k`;
  return `JOD ${value.toLocaleString()}`;
}

function KpiCard({ icon: Icon, label, value, sub, color = "text-foreground" }: {
  icon: React.ElementType; label: string; value: string; sub?: string; color?: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
          <Icon className={`w-4 h-4 ${color}`} />
        </div>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
      <p className={`text-2xl font-bold tabular-nums ${color}`}>{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
    </Card>
  );
}

function ChartEmpty({ message }: { message: string }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-muted-foreground">
      <Inbox className="w-6 h-6" aria-hidden />
      <p className="text-sm">{message}</p>
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <Card className="p-4 border-destructive/40">
      <div className="flex items-center gap-3 text-destructive">
        <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden />
        <p className="text-sm">{message}</p>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const { t, lang } = useI18n();
  const { data: overview, isLoading: ovLoading, isError: ovError } = useGetPlatformOverview({ query: { queryKey: getGetPlatformOverviewQueryKey() } });
  const { data: trends, isLoading: trLoading, isError: trError } = useGetFundingTrends({ query: { queryKey: getGetFundingTrendsQueryKey() } });
  const { data: dist, isLoading: diLoading, isError: diError } = useGetScoreDistribution({ query: { queryKey: getGetScoreDistributionQueryKey() } });
  const { data: benchmarks, isError: beError } = useGetEsgBenchmarks({ query: { queryKey: getGetEsgBenchmarksQueryKey() } });
  const { data: applications, isLoading: appsLoading } = useListApplications({}, { query: { queryKey: getListApplicationsQueryKey() } });

  const localizedTrends = trends?.map(pt => ({
    ...pt,
    month: lang === "ar" ? MONTHS_AR[pt.month] ?? pt.month : pt.month,
  }));

  const hasFundingData = localizedTrends?.some(pt => pt.approved > 0 || pt.disbursed > 0) ?? false;
  const hasVolumeData = localizedTrends?.some(pt => pt.applications > 0) ?? false;
  const hasDistData = dist?.some(bucket => bucket.count > 0) ?? false;
  const anyError = ovError || trError || diError || beError;

  return (
    <div className="space-y-6">
      <PageHeader title={t("org_platform_dashboard_title")} sub={t("org_platform_dashboard_subtitle")} />

      {anyError && <ErrorBanner message={t("org_analytics_error")} />}

      {ovLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1,2,3,4,5,6,7,8].map(i => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : overview && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KpiCard icon={Users} label={t("org_analytics_kpi_companies")} value={overview.totalCompanies.toLocaleString()} sub={t("org_analytics_kpi_companies_sub").replace("{n}", String(overview.verifiedCompanies))} />
          <KpiCard icon={DollarSign} label={t("org_analytics_kpi_funding")} value={formatJodCompact(overview.totalFundingDisbursed)} sub={t("org_analytics_kpi_funding_sub")} color="text-emerald-700 dark:text-emerald-400" />
          <KpiCard icon={BarChart3} label={t("org_analytics_kpi_applications")} value={overview.totalApplications.toLocaleString()} sub={t("org_analytics_kpi_applications_sub").replace("{n}", String(overview.approvedApplications))} />
          <KpiCard icon={TrendingUp} label={t("org_analytics_kpi_approval")} value={overview.approvalRate != null ? `${(overview.approvalRate * 100).toFixed(1)}%` : "—"} sub={t("org_analytics_kpi_approval_sub")} color="text-blue-700 dark:text-blue-400" />
          <KpiCard icon={Gauge} label={t("org_analytics_kpi_financial")} value={overview.avgFinancialScore.toFixed(1)} sub={t("org_analytics_kpi_financial_sub")} color="text-amber-700 dark:text-amber-400" />
          <KpiCard icon={Leaf} label={t("org_analytics_kpi_esg")} value={overview.avgEsgScore.toFixed(1)} sub={t("org_analytics_kpi_esg_sub")} color="text-teal-700 dark:text-teal-400" />
          <KpiCard icon={Landmark} label={t("org_analytics_kpi_opportunities")} value={overview.activeOpportunities.toLocaleString()} sub={t("org_analytics_kpi_opportunities_sub")} />
          <KpiCard icon={Clock} label={t("org_analytics_kpi_time")} value={overview.avgTimeToFunding != null ? `${overview.avgTimeToFunding}d` : "—"} sub={t("org_analytics_kpi_time_sub")} color="text-purple-700 dark:text-purple-400" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("org_analytics_funding_title")}</CardTitle>
            <CardDescription>{t("org_analytics_funding_desc")}</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]" role="img" aria-label={t("org_analytics_funding_title")}>
            {trLoading ? <Skeleton className="w-full h-full" /> : !hasFundingData ? <ChartEmpty message={t("org_analytics_empty")} /> : localizedTrends && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={localizedTrends} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                  <RechartsTooltip contentStyle={tooltipStyle} itemStyle={{ color: "var(--foreground)" }} formatter={(value: number) => formatJodCompact(value)} />
                  <Legend />
                  <Line type="monotone" dataKey="approved" stroke="var(--chart-5)" strokeWidth={2} dot={false} name={t("org_analytics_series_approved")} />
                  <Line type="monotone" dataKey="disbursed" stroke="var(--chart-2)" strokeWidth={2} strokeDasharray="6 3" dot={false} name={t("org_analytics_series_disbursed")} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("org_analytics_volume_title")}</CardTitle>
            <CardDescription>{t("org_analytics_volume_desc")}</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]" role="img" aria-label={t("org_analytics_volume_title")}>
            {trLoading ? <Skeleton className="w-full h-full" /> : !hasVolumeData ? <ChartEmpty message={t("org_analytics_empty")} /> : localizedTrends && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={localizedTrends} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <RechartsTooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                  <Bar dataKey="applications" fill="var(--chart-5)" radius={[4, 4, 0, 0]} name={t("org_analytics_series_applications")} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("org_analytics_dist_title")}</CardTitle>
            <CardDescription>{t("org_analytics_dist_desc")}</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]" role="img" aria-label={t("org_analytics_dist_title")}>
            {diLoading ? <Skeleton className="w-full h-full" /> : !hasDistData ? <ChartEmpty message={t("org_analytics_empty")} /> : dist && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dist} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="range" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <RechartsTooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                  <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} name={t("org_analytics_series_companies")} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {benchmarks && benchmarks.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{t("org_analytics_esg_title")}</CardTitle>
              <CardDescription>{t("org_analytics_esg_desc")}</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]" role="img" aria-label={t("org_analytics_esg_title")}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={benchmarks} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                  <XAxis type="number" domain={[0, 100]} stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="industry" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={110} />
                  <RechartsTooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                  <Bar dataKey="avgOverall" fill="var(--chart-3)" radius={[0, 4, 4, 0]} name={t("org_analytics_series_avg_esg")} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {benchmarks && benchmarks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t("org_analytics_pillar_title")}</CardTitle>
            <CardDescription>{t("org_analytics_pillar_desc")}</CardDescription>
          </CardHeader>
          <CardContent className="h-[340px]" role="img" aria-label={t("org_analytics_pillar_title")}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={benchmarks.slice(0, 6)} outerRadius="70%">
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="industry" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                <Radar name={t("org_analytics_series_env")} dataKey="avgEnvironmental" stroke="var(--chart-3)" fill="var(--chart-3)" fillOpacity={0.15} />
                <Radar name={t("org_analytics_series_social")} dataKey="avgSocial" stroke="var(--chart-5)" fill="var(--chart-5)" fillOpacity={0.15} />
                <Radar name={t("org_analytics_series_gov")} dataKey="avgGovernance" stroke="var(--chart-2)" fill="var(--chart-2)" fillOpacity={0.15} />
                <Legend />
                <RechartsTooltip contentStyle={tooltipStyle} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("org_dashboard_recent_apps_title")}</CardTitle>
          <CardDescription>{t("org_dashboard_recent_apps_desc")}</CardDescription>
        </CardHeader>
        <CardContent>
          {appsLoading ? <Skeleton className="w-full h-64" /> : applications && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("org_dashboard_col_company")}</TableHead>
                  <TableHead>{t("org_dashboard_col_opportunity")}</TableHead>
                  <TableHead>{t("org_dashboard_col_amount")}</TableHead>
                  <TableHead>{t("org_dashboard_col_status")}</TableHead>
                  <TableHead>{t("org_dashboard_col_date")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.slice(0, 5).map(app => (
                  <TableRow key={app.id}>
                    <TableCell className="font-medium">{app.companyName || `Company #${app.companyId}`}</TableCell>
                    <TableCell>{app.opportunityTitle || `Opp #${app.opportunityId}`}</TableCell>
                    <TableCell>{formatJodCompact(app.requestedAmount)}</TableCell>
                    <TableCell>
                      <Badge variant={
                        app.status === "approved" || app.status === "disbursed" ? "default" :
                        app.status === "rejected" ? "destructive" : "secondary"
                      }>
                        {app.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{format(new Date(app.createdAt), "MMM d, yyyy")}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
