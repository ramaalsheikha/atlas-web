import { useQueryClient } from "@tanstack/react-query";
import { useAdminSystem, getAdminSystemQueryKey } from "@/api";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/pipeline";
import {
  Activity, CheckCircle2, XCircle, RefreshCw, Database,
  Clock, FileText, AlertTriangle,
} from "lucide-react";

const COUNT_LABELS: Record<string, string> = {
  accounts: "Accounts",
  smeProfiles: "Company Profiles",
  bankProfiles: "Bank Profiles",
  govProfiles: "Government Profiles",
  documents: "Documents",
  fundingOpportunities: "Funding Opportunities",
  fundingPrograms: "Funding Programmes",
  fundingApplications: "Applications",
  financialIdentities: "Financial Identities",
  esgAssessments: "ESG Assessments",
  carbonRecords: "Carbon Records",
  pipelineEntries: "Pipeline Entries",
  notifications: "Notifications",
  auditLogs: "Audit Logs",
};

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${Math.floor(seconds % 60)}s`;
}

export default function AdminSystem() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const { data: system, isLoading, isError, isFetching } = useAdminSystem({
    query: { queryKey: getAdminSystemQueryKey() }
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-96" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (isError || !system) {
    return (
      <Card className="flex items-center justify-center py-16">
        <div className="text-center text-muted-foreground">
          <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Could not load system status. Please try again.</p>
        </div>
      </Card>
    );
  }

  const countEntries = Object.entries(system.counts);

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <span className="flex items-center gap-2">
            {t("org_admin_system_title")}
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${system.databaseReachable ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/5" : "text-red-400 border-red-500/30 bg-red-500/5"}`}>
              {system.databaseReachable ? "Operational" : "Database Unreachable"}
            </span>
          </span>
        }
        sub={t("org_admin_system_subtitle")}
        actions={
          <Button size="sm" variant="outline" className="gap-1.5 h-8" disabled={isFetching}
            onClick={() => queryClient.invalidateQueries({ queryKey: getAdminSystemQueryKey() })}>
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} />Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Database className="w-3.5 h-3.5 text-muted-foreground" />
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Database</p>
            </div>
            {system.databaseReachable
              ? <p className="text-2xl font-bold text-emerald-400 flex items-center gap-1.5"><CheckCircle2 className="w-5 h-5" />Reachable</p>
              : <p className="text-2xl font-bold text-red-400 flex items-center gap-1.5"><XCircle className="w-5 h-5" />Down</p>}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-3.5 h-3.5 text-muted-foreground" />
              <p className="text-xs text-muted-foreground uppercase tracking-wider">API Uptime</p>
            </div>
            <p className="text-2xl font-bold tabular-nums text-primary">{formatUptime(system.uptimeSeconds)}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Started {new Date(system.startedAt).toLocaleString("en-JO")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-3.5 h-3.5 text-muted-foreground" />
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Last Audit Event</p>
            </div>
            <p className="text-lg font-bold tabular-nums">
              {system.lastAuditEventAt ? new Date(system.lastAuditEventAt).toLocaleString("en-JO") : "None yet"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-3.5 h-3.5 text-muted-foreground" />
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Records</p>
            </div>
            <p className="text-2xl font-bold tabular-nums text-indigo-400">
              {countEntries.reduce((s, [, v]) => s + v, 0).toLocaleString()}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Across {countEntries.length} tables</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-1.5"><Database className="w-3.5 h-3.5" />Table Counts</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/40">
                  <th className="text-left px-4 py-2 text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Table</th>
                  <th className="text-right px-4 py-2 text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Rows</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {countEntries.map(([key, value]) => (
                  <tr key={key} className="hover:bg-muted/10 transition-colors">
                    <td className="px-4 py-2.5 text-xs font-medium">{COUNT_LABELS[key] ?? key}</td>
                    <td className="px-4 py-2.5 text-xs tabular-nums text-right">{value.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
