import { useState } from "react";
import { Link } from "wouter";
import {
  useListApplications, getListApplicationsQueryKey,
  useUpdateApplication, getGovDashboardQueryKey, getBankDashboardQueryKey,
} from "@/api";
import { useQueryClient } from "@tanstack/react-query";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, PipelineSteps } from "@/components/pipeline";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import {
  CheckCircle2, XCircle, MessageSquare, Search, Building2,
  Filter, ChevronRight, Handshake, Inbox
} from "lucide-react";

type FilterStatus = "all" | "pending" | "approved" | "rejected";

const FILTER_TABS: { id: FilterStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending Review" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

const STATUS_COLORS: Record<string, string> = {
  approved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  disbursed: "bg-teal-500/15 text-teal-400 border-teal-500/30",
  submitted: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  under_review: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  rejected: "bg-red-500/15 text-red-400 border-red-500/30",
  draft: "bg-muted text-muted-foreground border-border",
};

type ActionType = "approve" | "reject" | "request";

export default function BankApplications() {
  const { t } = useI18n();
  const [filter, setFilter] = useState<FilterStatus>("pending");
  const [search, setSearch] = useState("");
  const [action, setAction] = useState<{ type: ActionType; appId: number } | null>(null);
  const [notes, setNotes] = useState("");

  const queryClient = useQueryClient();
  const { data: applications, isLoading } = useListApplications({}, {
    query: { queryKey: getListApplicationsQueryKey({}) }
  });
  const updateApp = useUpdateApplication();

  const filtered = (applications ?? []).filter(app => {
    const matchSearch = app.opportunityTitle?.toLowerCase().includes(search.toLowerCase()) ||
      `company #${app.companyId}`.includes(search.toLowerCase());
    if (filter === "pending") return matchSearch && (app.status === "submitted" || app.status === "under_review");
    if (filter === "approved") return matchSearch && (app.status === "approved" || app.status === "disbursed");
    if (filter === "rejected") return matchSearch && app.status === "rejected";
    return matchSearch;
  });

  const counts = {
    all: applications?.length ?? 0,
    pending: applications?.filter(a => a.status === "submitted" || a.status === "under_review").length ?? 0,
    approved: applications?.filter(a => a.status === "approved" || a.status === "disbursed").length ?? 0,
    rejected: applications?.filter(a => a.status === "rejected").length ?? 0,
  };

  const [actionError, setActionError] = useState("");

  const handleAction = () => {
    if (!action) return;
    const statusMap: Record<ActionType, "approved" | "rejected" | "under_review"> = {
      approve: "approved",
      reject: "rejected",
      request: "under_review",
    };
    setActionError("");
    updateApp.mutate({
      id: action.appId,
      data: { status: statusMap[action.type], reviewNotes: notes || undefined }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["applications"] });
        queryClient.invalidateQueries({ queryKey: getGovDashboardQueryKey() });
        queryClient.invalidateQueries({ queryKey: getBankDashboardQueryKey() });
        setAction(null);
        setNotes("");
      },
      onError: err => setActionError(err instanceof Error ? err.message : "The action could not be completed."),
    });
  };

  const actionConfig = {
    approve: { title: "Approve Application", desc: "This will mark the application as approved and notify the company.", btnClass: "bg-emerald-600 hover:bg-emerald-700 text-white", btnLabel: "Confirm Approval" },
    reject: { title: "Reject Application", desc: "This will reject the application. Please provide a reason.", btnClass: "bg-red-600 hover:bg-red-700 text-white", btnLabel: "Confirm Rejection" },
    request: { title: "Start Review / Request Information", desc: "The application status will be moved to 'Under Review'. Specify what is needed.", btnClass: "bg-purple-600 hover:bg-purple-700 text-white", btnLabel: "Move to Review" },
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("org_bank_applications_title")} sub={t("org_bank_applications_subtitle")} />

      <PipelineSteps
        steps={[
          { icon: Inbox, title: "Received", meta: String(counts.all), status: counts.all > 0 ? "done" : "pending" },
          { icon: Filter, title: "Pending Review", meta: String(counts.pending), status: counts.pending > 0 ? "active" : "done" },
          { icon: CheckCircle2, title: "Approved", meta: String(counts.approved), status: counts.approved > 0 ? "done" : "pending" },
          { icon: XCircle, title: "Rejected", meta: String(counts.rejected), status: counts.rejected > 0 ? "blocked" : "pending" },
        ]}
      />

      <div className="flex items-center gap-1 border-b border-border">
        {FILTER_TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              filter === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-mono ${
              filter === tab.id ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
            }`}>{counts[tab.id]}</span>
          </button>
        ))}
        <div className="ml-auto pb-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input placeholder="Search applications..." className="pl-8 h-8 text-sm w-56" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="flex items-center justify-center py-16">
          <div className="text-center text-muted-foreground">
            <Filter className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p>No applications in this category</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map(app => (
            <Card key={app.id} className="hover:border-border transition-all">
              <CardContent className="p-0">
                <div className="flex items-center gap-4 px-5 py-4">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-4 h-4 text-primary" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm">{app.opportunityTitle ?? `Opportunity #${app.opportunityId}`}</p>
                      <span className={`text-xs px-2 py-0.5 rounded border ${STATUS_COLORS[app.status]}`}>
                        {app.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Company #{app.companyId} · {app.type.charAt(0).toUpperCase() + app.type.slice(1)} · JOD {app.requestedAmount.toLocaleString()}
                      {app.aiRiskScore && <span className={`ml-2 font-medium ${app.aiRiskScore >= 70 ? "text-emerald-400" : app.aiRiskScore >= 40 ? "text-amber-400" : "text-red-400"}`}>AI Risk {app.aiRiskScore.toFixed(0)}</span>}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {app.status === "under_review" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                        onClick={() => setAction({ type: "approve", appId: app.id })}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve
                      </Button>
                    )}
                    {app.status === "submitted" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 gap-1.5 text-xs text-purple-400 hover:text-purple-300 hover:bg-purple-500/10"
                        onClick={() => setAction({ type: "request", appId: app.id })}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Start Review
                      </Button>
                    )}
                    {(app.status === "submitted" || app.status === "under_review") && (
                      <>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 gap-1.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          onClick={() => setAction({ type: "reject", appId: app.id })}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </Button>
                      </>
                    )}
                    {(app.status === "approved" || app.status === "disbursed") && (
                      <Link href={`/bank/deals/${app.id}`}>
                        <Button size="sm" variant="ghost" className="h-8 gap-1.5 text-xs text-teal-400 hover:text-teal-300 hover:bg-teal-500/10">
                          <Handshake className="w-3.5 h-3.5" />
                          {t("deal_room_title")}
                        </Button>
                      </Link>
                    )}
                    <Link href={`/applications/${app.id}`}>
                      <Button size="sm" variant="outline" className="h-8 gap-1 text-xs">
                        View <ChevronRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  </div>
                </div>
                {app.reviewNotes && (
                  <div className="mx-5 mb-3 px-3 py-2 rounded-lg bg-muted/50 border border-border/50 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">Notes: </span>{app.reviewNotes}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!action} onOpenChange={o => { if (!o) { setAction(null); setNotes(""); setActionError(""); } }}>
        <DialogContent className="max-w-md">
          {action && (
            <>
              <DialogHeader>
                <DialogTitle>{actionConfig[action.type].title}</DialogTitle>
                <DialogDescription>{actionConfig[action.type].desc}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 pt-1">
                <Textarea
                  placeholder={action.type === "approve" ? "Optional notes for the company..." : action.type === "reject" ? "Reason for rejection (required for company notification)..." : "Specify what additional information or documents are required..."}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="h-28 resize-none"
                />
                {actionError && (
                  <p className="text-xs text-red-500 bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2">{actionError}</p>
                )}
                <div className="flex gap-3">
                  <Button
                    className={`flex-1 ${actionConfig[action.type].btnClass}`}
                    onClick={handleAction}
                    disabled={updateApp.isPending}
                  >
                    {updateApp.isPending ? "Processing..." : actionConfig[action.type].btnLabel}
                  </Button>
                  <Button variant="outline" onClick={() => { setAction(null); setNotes(""); }}>
                    Cancel
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
