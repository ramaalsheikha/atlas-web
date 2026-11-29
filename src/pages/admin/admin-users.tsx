import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useAdminUsers, getAdminUsersQueryKey, useUpdateAccountStatus,
  type AccountStatusLabel,
} from "@/api";
import { useI18n } from "@/lib/i18n";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/pipeline";
import {
  Shield, Search, Building2, Landmark,
  Globe, Banknote, ChevronLeft, ChevronRight, AlertTriangle,
} from "lucide-react";

const PAGE_SIZE = 20;

const TYPE_ICONS: Record<string, React.ElementType> = {
  sme: Building2,
  bank: Landmark,
  funding_institution: Banknote,
  government: Globe,
  admin: Shield,
};

const TYPE_LABELS: Record<string, string> = {
  sme: "Companies",
  bank: "Banks",
  funding_institution: "Funding institutions",
  government: "Government",
  admin: "Admins",
};

const TYPE_COLORS: Record<string, string> = {
  sme: "text-purple-400 bg-purple-500/10",
  bank: "text-blue-400 bg-blue-500/10",
  funding_institution: "text-amber-400 bg-amber-500/10",
  government: "text-teal-400 bg-teal-500/10",
  admin: "text-primary bg-primary/10",
};

const STATUS_STYLES: Record<AccountStatusLabel, { dot: string; text: string }> = {
  verified: { dot: "bg-emerald-400", text: "text-emerald-400" },
  pending: { dot: "bg-amber-400", text: "text-amber-400" },
  suspended: { dot: "bg-red-400", text: "text-red-400" },
  rejected: { dot: "bg-gray-500", text: "text-gray-400" },
};

export default function AdminUsers() {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [actionError, setActionError] = useState("");

  const queryClient = useQueryClient();
  const params = { page, pageSize: PAGE_SIZE };
  const { data, isLoading, isError } = useAdminUsers(params, {
    query: { queryKey: getAdminUsersQueryKey(params) }
  });
  const updateStatus = useUpdateAccountStatus();

  const users = data?.items ?? [];
  const filtered = users.filter(u => {
    const name = u.profileName ?? "";
    const matchSearch = !search
      || name.toLowerCase().includes(search.toLowerCase())
      || u.email.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || u.accountType === filterType;
    const matchStatus = filterStatus === "all" || u.accountStatus === filterStatus;
    return matchSearch && matchType && matchStatus;
  });

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  const typeCounts: Record<string, number> = {};
  for (const u of users) typeCounts[u.accountType] = (typeCounts[u.accountType] ?? 0) + 1;

  function applyStatus(accountId: number, status: "verify" | "suspend" | "reject" | "review") {
    setActionError("");
    updateStatus.mutate({ id: accountId, data: { status } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
      onError: err => setActionError(err instanceof Error ? err.message : "Status change failed."),
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("org_admin_users_title")}
        sub={data ? `${data.total} platform accounts` : "Loading accounts…"}
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {["sme", "bank", "funding_institution", "government", "admin"].map(type => {
          const Icon = TYPE_ICONS[type];
          const col = TYPE_COLORS[type];
          return (
            <Card key={type} className={`cursor-pointer transition-all ${filterType === type ? "border-primary/40 bg-primary/5" : "hover:border-border"}`}
              onClick={() => setFilterType(t => t === type ? "all" : type)}>
              <div className="p-3 flex items-center gap-2.5">
                <div className={`p-1.5 rounded-lg ${col.split(" ")[1]}`}>
                  <Icon className={`w-3.5 h-3.5 ${col.split(" ")[0]}`} />
                </div>
                <div>
                  <p className="text-base font-bold tabular-nums">{typeCounts[type] ?? 0}</p>
                  <p className="text-[10px] text-muted-foreground">{TYPE_LABELS[type] ?? type}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-52">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input className="w-full h-9 pl-9 pr-4 rounded-lg border border-border bg-muted/30 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Search this page by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="h-9 px-3 rounded-lg border border-border bg-muted/30 text-sm text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="verified">Verified</option>
          <option value="pending">Pending</option>
          <option value="suspended">Suspended</option>
          <option value="rejected">Rejected</option>
        </select>
        {(filterType !== "all" || filterStatus !== "all" || search) && (
          <Button variant="ghost" size="sm" className="h-9 text-xs" onClick={() => { setFilterType("all"); setFilterStatus("all"); setSearch(""); }}>
            Clear filters
          </Button>
        )}
      </div>

      {actionError && (
        <p className="text-xs text-red-500 bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2">{actionError}</p>
      )}

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-14" />)}
        </div>
      ) : isError ? (
        <Card className="flex items-center justify-center py-16">
          <div className="text-center text-muted-foreground">
            <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Could not load users. Please try again.</p>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50">
                  {["Account", "Type", "Organization", "Status", "Joined", ""].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {filtered.map(u => {
                  const Icon = TYPE_ICONS[u.accountType] ?? Shield;
                  const col = TYPE_COLORS[u.accountType] ?? "text-muted-foreground bg-muted";
                  const st = STATUS_STYLES[u.accountStatus] ?? STATUS_STYLES.pending;
                  return (
                    <tr key={u.accountId} className="hover:bg-muted/10 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold ${col}`}>
                            {(u.profileName ?? u.email).slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-foreground text-xs">{u.profileName ?? "—"}</p>
                            <p className="text-[11px] text-muted-foreground">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Icon className={`w-3.5 h-3.5 ${col.split(" ")[0]}`} />
                          <span className="text-xs text-muted-foreground">{TYPE_LABELS[u.accountType] ?? u.accountType}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{u.profileName ?? "—"}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                          <span className={`text-[11px] font-medium capitalize ${st.text}`}>{u.accountStatus}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground tabular-nums">{new Date(u.createdAt).toLocaleDateString("en-JO")}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 justify-end">
                          {u.accountStatus === "pending" && (
                            <Button size="sm" variant="default" className="h-6 px-2 text-[10px]" disabled={updateStatus.isPending}
                              onClick={() => applyStatus(u.accountId, "verify")}>Verify</Button>
                          )}
                          {u.accountStatus === "verified" && u.accountType !== "admin" && (
                            <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] text-amber-400 border-amber-500/30 hover:bg-amber-500/10" disabled={updateStatus.isPending}
                              onClick={() => applyStatus(u.accountId, "suspend")}>Suspend</Button>
                          )}
                          {(u.accountStatus === "suspended" || u.accountStatus === "rejected") && (
                            <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10" disabled={updateStatus.isPending}
                              onClick={() => applyStatus(u.accountId, "verify")}>Restore</Button>
                          )}
                          {u.accountStatus === "pending" && (
                            <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] text-red-400 border-red-500/30 hover:bg-red-500/10" disabled={updateStatus.isPending}
                              onClick={() => applyStatus(u.accountId, "reject")}>Reject</Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-muted-foreground text-sm">No users match the current filters.</div>
            )}
          </div>
        </Card>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1 text-xs h-8" disabled={page <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}>
              <ChevronLeft className="w-3.5 h-3.5" /> Previous
            </Button>
            <Button variant="outline" size="sm" className="gap-1 text-xs h-8" disabled={page >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}>
              Next <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
