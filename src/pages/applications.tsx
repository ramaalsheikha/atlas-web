import { useListApplications, getListApplicationsQueryKey, useGetApplicationStats, getGetApplicationStatsQueryKey, useMyCompanyId } from "@/api";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { Briefcase, ChevronRight, Handshake, Star } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { useState } from "react";
import { useI18n, statusLabel } from "@/lib/i18n";
import MatchedDealsPanel from "@/components/matched-deals-panel";
import { Button } from "@/components/ui/button";
import { useRole, type UserRole } from "@/context/role-context";
import { PageHeader } from "@/components/pipeline";

const DEAL_PREFIX: Partial<Record<UserRole, string>> = {
  sme: "/sme",
  bank: "/bank",
  gov: "/gov",
  admin: "/bank",
};

const STATUS_COLORS: Record<string, string> = {
  approved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  disbursed: "bg-teal-500/15 text-teal-400 border-teal-500/30",
  submitted: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  under_review: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  rejected: "bg-red-500/15 text-red-400 border-red-500/30",
  draft: "bg-muted text-muted-foreground border-border",
};

const TYPE_KEYS = {
  loan: "pg_type_loan",
  grant: "pg_type_grant",
  investment: "pg_type_investment",
  government: "pg_type_government",
} as const;

type StatusFilter = "all" | "draft" | "submitted" | "under_review" | "approved" | "rejected" | "disbursed";

export default function Applications() {
  const { t, lang } = useI18n();
  const { role } = useRole();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const companyId = useMyCompanyId();
  const [activeTab, setActiveTab] = useState(() =>
    new URLSearchParams(window.location.search).get("tab") === "matches" ? "matches" : "applications"
  );

  const { data: applications, isLoading } = useListApplications(
    statusFilter !== "all" ? { status: statusFilter } : {},
    {
      query: {
        queryKey: getListApplicationsQueryKey(statusFilter !== "all" ? { status: statusFilter } : {}),
        refetchInterval: 15000,
        refetchOnWindowFocus: true,
      },
    }
  );
  const { data: stats } = useGetApplicationStats({
    query: {
      queryKey: getGetApplicationStatsQueryKey(),
      refetchInterval: 15000,
      refetchOnWindowFocus: true,
    },
  });

  const filters: { label: string; value: StatusFilter; count?: number }[] = [
    { label: t("pg_filter_all"), value: "all", count: stats?.total },
    { label: statusLabel(t, "draft"), value: "draft", count: stats?.draft },
    { label: statusLabel(t, "submitted"), value: "submitted", count: stats?.submitted },
    { label: statusLabel(t, "under_review"), value: "under_review", count: stats?.underReview },
    { label: statusLabel(t, "approved"), value: "approved", count: stats?.approved },
    { label: statusLabel(t, "rejected"), value: "rejected", count: stats?.rejected },
    { label: statusLabel(t, "disbursed"), value: "disbursed", count: stats?.disbursed },
  ];

  const applicationsBody = (
    <div className="space-y-6">
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">{t("pg_app_stat_total")}</p>
            <p className="text-2xl font-bold mt-1">{stats.total}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">{statusLabel(t, "approved")}</p>
            <p className="text-2xl font-bold mt-1 text-emerald-400">{stats.approved + stats.disbursed}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">{statusLabel(t, "under_review")}</p>
            <p className="text-2xl font-bold mt-1 text-purple-400">{stats.underReview}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">{t("pg_app_stat_total_value")}</p>
            <p className="text-2xl font-bold mt-1">${new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(stats.totalApprovedAmount)}</p>
          </Card>
        </div>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        {filters.map(f => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
              statusFilter === f.value
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {f.label}{f.count !== undefined ? ` (${f.count})` : ""}
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1,2,3,4].map(i => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : !applications || applications.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center text-muted-foreground">
              <Briefcase className="w-10 h-10 mb-2 opacity-30" />
              <p>{t("pg_app_empty")}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border hover:bg-transparent">
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground ps-6">{t("pg_app_th_company")}</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">{t("pg_app_th_opportunity")}</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">{t("pg_app_th_type")}</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground text-end">{t("pg_app_th_amount")}</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground text-end">{t("pg_app_th_ai_risk")}</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">{t("pg_app_th_status")}</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">{t("pg_app_th_date")}</TableHead>
                  <TableHead className="w-8" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map(app => (
                  <TableRow key={app.id} className="cursor-pointer hover:bg-muted/30 transition-colors border-b border-border/50">
                    <TableCell className="ps-6">
                      <Link href={`/applications/${app.id}`} className="block font-medium text-sm">{app.companyName ?? `${t("pg_app_company_prefix")} #${app.companyId}`}</Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/applications/${app.id}`} className="block text-sm text-muted-foreground line-clamp-1">{app.opportunityTitle ?? `${t("pg_app_opportunity_prefix")} #${app.opportunityId}`}</Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/applications/${app.id}`} className="block text-sm">{app.type in TYPE_KEYS ? t(TYPE_KEYS[app.type as keyof typeof TYPE_KEYS]) : app.type}</Link>
                    </TableCell>
                    <TableCell className="text-end">
                      <Link href={`/applications/${app.id}`} className="block font-mono text-sm tabular-nums">${app.requestedAmount.toLocaleString()}</Link>
                    </TableCell>
                    <TableCell className="text-end">
                      <Link href={`/applications/${app.id}`} className="block">
                        {app.aiRiskScore != null ? (
                          <span className={`font-mono text-sm tabular-nums ${app.aiRiskScore >= 70 ? "text-emerald-400" : app.aiRiskScore >= 50 ? "text-amber-400" : "text-red-400"}`}>
                            {app.aiRiskScore.toFixed(1)}
                          </span>
                        ) : <span className="text-muted-foreground">—</span>}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/applications/${app.id}`} className="block">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${STATUS_COLORS[app.status] ?? ""}`}>
                          {statusLabel(t, app.status)}
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/applications/${app.id}`} className="block text-xs text-muted-foreground">{format(new Date(app.createdAt), "MMM d, yyyy")}</Link>
                    </TableCell>
                    <TableCell>
                      {(app.status === "approved" || app.status === "disbursed") && DEAL_PREFIX[role] ? (
                        <Link href={`${DEAL_PREFIX[role]}/deals/${app.id}`}>
                          <Button size="sm" variant="outline" className="h-7 gap-1 text-xs whitespace-nowrap">
                            <Handshake className="w-3.5 h-3.5" />
                            {t("deal_open_deal_room")}
                          </Button>
                        </Link>
                      ) : (
                        <Link href={`/applications/${app.id}`}>
                          <ChevronRight className="w-4 h-4 text-muted-foreground rtl:rotate-180" />
                        </Link>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader title={t("pg_app_title")} sub={t("pg_app_subtitle")} />

      {companyId != null ? (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-muted/50 border border-border">
            <TabsTrigger value="applications">{t("pg_app_title")}</TabsTrigger>
            <TabsTrigger value="matches" className="gap-1.5">
              <Star className="w-3.5 h-3.5" />
              {lang === "ar" ? "الصفقات المطابقة" : "Matched Deals"}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="applications" className="mt-4">
            {applicationsBody}
          </TabsContent>
          <TabsContent value="matches" className="mt-4">
            <MatchedDealsPanel companyId={companyId} />
          </TabsContent>
        </Tabs>
      ) : applicationsBody}
    </div>
  );
}
