import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useVerificationQueue, getVerificationQueueQueryKey, useDecideVerification,
  type VerificationQueueItem,
} from "@/api";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/pipeline";
import {
  CheckCircle2, XCircle, FileText, Shield, AlertTriangle,
  Building2, Landmark, Banknote, Globe,
} from "lucide-react";

const TYPE_ICON: Record<string, React.ElementType> = {
  sme: Building2, bank: Landmark, funding_institution: Banknote, government: Globe, admin: Shield,
};

const DOC_STATUS_STYLES: Record<string, string> = {
  verified: "border-emerald-500/30 text-emerald-400",
  pending: "border-amber-500/30 text-amber-400",
  rejected: "border-red-500/30 text-red-400",
};

export default function AdminVerification() {
  const { t } = useI18n();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [actionError, setActionError] = useState("");

  const queryClient = useQueryClient();
  const { data: queue, isLoading, isError } = useVerificationQueue({
    query: { queryKey: getVerificationQueueQueryKey() }
  });
  const decide = useDecideVerification();

  const items = queue ?? [];
  const selected: VerificationQueueItem | null = items.find(i => i.accountId === selectedId) ?? null;

  function handleDecision(action: "approve" | "reject") {
    if (!selected) return;
    setActionError("");
    decide.mutate({ accountId: selected.accountId, data: { action, notes: notes || undefined } }, {
      onSuccess: () => {
        setSelectedId(null);
        setNotes("");
        queryClient.invalidateQueries({ queryKey: getVerificationQueueQueryKey() });
        queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      },
      onError: err => setActionError(err instanceof Error ? err.message : "The decision could not be saved."),
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("org_admin_verification_title")}
        sub={isLoading ? "Loading queue…" : `${items.length} account${items.length === 1 ? "" : "s"} awaiting verification`}
      />

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20" />)}
        </div>
      ) : isError ? (
        <Card className="flex items-center justify-center py-16">
          <div className="text-center text-muted-foreground">
            <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Could not load the verification queue. Please try again.</p>
          </div>
        </Card>
      ) : items.length === 0 ? (
        <Card className="flex flex-col items-center py-16 text-muted-foreground gap-2">
          <CheckCircle2 className="w-8 h-8 opacity-30" />
          <p className="text-sm">The verification queue is empty — all accounts reviewed.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-2">
            {items.map(item => {
              const Icon = TYPE_ICON[item.accountType] ?? Shield;
              const isSelected = selectedId === item.accountId;
              return (
                <Card key={item.accountId} className={`cursor-pointer transition-all ${isSelected ? "border-primary/40 bg-primary/5" : "hover:border-border"}`}
                  onClick={() => { setSelectedId(isSelected ? null : item.accountId); setNotes(""); setActionError(""); }}>
                  <CardContent className="p-4 flex items-start gap-3">
                    <div className={`p-2 rounded-xl mt-0.5 ${
                      item.accountType === "sme" ? "bg-purple-500/10" :
                      item.accountType === "bank" ? "bg-blue-500/10" :
                      item.accountType === "funding_institution" ? "bg-amber-500/10" :
                      item.accountType === "government" ? "bg-teal-500/10" : "bg-muted/50"
                    }`}>
                      <Icon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold truncate">{item.profileName ?? item.email}</p>
                        <span className="text-[10px] px-1.5 py-0.5 rounded border border-border text-muted-foreground capitalize">{item.accountType}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{item.email}</p>
                      {item.documents.length > 0 && (
                        <div className="flex items-center gap-1.5 mt-1.5 text-[10px] text-muted-foreground">
                          <FileText className="w-3 h-3" />
                          {item.documents.length} document{item.documents.length === 1 ? "" : "s"} submitted
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                      <span className="text-[10px] px-1.5 py-0.5 rounded border border-amber-500/30 bg-amber-500/5 text-amber-400">Pending</span>
                      <span className="text-[10px] text-muted-foreground">{new Date(item.submittedAt).toLocaleDateString("en-JO")}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div>
            {selected ? (
              <Card className="sticky top-4">
                <CardHeader className="pb-3 border-b border-border/50">
                  <CardTitle className="text-sm">{selected.profileName ?? selected.email}</CardTitle>
                  <p className="text-xs text-muted-foreground capitalize">{selected.accountType} account verification</p>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Email</span>
                      <span className="font-medium">{selected.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Submitted</span>
                      <span>{new Date(selected.submittedAt).toLocaleDateString("en-JO")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Account ID</span>
                      <span className="font-mono">#{selected.accountId}</span>
                    </div>
                  </div>

                  {(() => {
                    const matches = selected.ownerIdMatch?.length ? selected.ownerIdMatch : selected.officerIdMatch;
                    if (!matches?.length) return null;
                    const allMatch = matches.every(m => m.match);
                    return (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-medium text-muted-foreground">
                            {selected.ownerIdMatch?.length ? "Owner ID verification (OCR)" : "Officer ID verification (OCR)"}
                          </p>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border ${allMatch ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-400" : "border-red-500/30 bg-red-500/5 text-red-400"}`}>
                            {allMatch ? "All matched" : "Mismatch"}
                          </span>
                        </div>
                        {matches.map(row => (
                          <div key={row.field} className="rounded-lg border border-border/50 p-2 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-medium">{row.field}</span>
                              {row.match
                                ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                : <AlertTriangle className="w-3.5 h-3.5 text-red-400" />}
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[10px]">
                              <div>
                                <p className="text-muted-foreground">Entered</p>
                                <p className="font-mono truncate">{row.entered || "—"}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Extracted (OCR)</p>
                                <p className={`font-mono truncate ${row.match ? "" : "text-red-400"}`}>{row.extracted || "—"}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}

                  {selected.registration && Object.keys(selected.registration).length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-muted-foreground">Registration details</p>
                      <div className="rounded-lg border border-border/50 divide-y divide-border/40">
                        {Object.entries(selected.registration)
                          .filter(([, v]) => v !== null && v !== undefined && v !== "")
                          .map(([k, v]) => (
                            <div key={k} className="flex justify-between gap-3 px-2 py-1.5 text-[11px]">
                              <span className="text-muted-foreground capitalize">{k.replace(/([A-Z])/g, " $1").trim()}</span>
                              <span className="font-medium truncate text-right">{String(v)}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground">Submitted documents</p>
                    {selected.documents.length === 0 ? (
                      <p className="text-[11px] text-muted-foreground">No documents uploaded.</p>
                    ) : selected.documents.map(doc => (
                      <div key={doc.id} className="flex items-center gap-2 text-[11px] p-2 rounded-lg border border-border/50">
                        <FileText className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                        <span className="flex-1 truncate">{doc.name}</span>
                        <span className={`px-1.5 py-0.5 rounded border text-[10px] ${DOC_STATUS_STYLES[doc.status] ?? "border-border text-muted-foreground"}`}>
                          {doc.status}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground">Decision notes</p>
                    <Textarea
                      placeholder="Optional notes recorded in the audit trail and sent to the applicant..."
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      className="h-20 resize-none text-xs"
                    />
                  </div>

                  {actionError && (
                    <p className="text-xs text-red-500 bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2">{actionError}</p>
                  )}

                  <div className="flex gap-2 pt-1">
                    <Button className="flex-1 h-8 text-xs" size="sm" disabled={decide.isPending}
                      onClick={() => handleDecision("approve")}>
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />Approve
                    </Button>
                    <Button variant="outline" className="flex-1 h-8 text-xs border-red-500/30 text-red-400 hover:bg-red-500/10" size="sm" disabled={decide.isPending}
                      onClick={() => handleDecision("reject")}>
                      <XCircle className="w-3.5 h-3.5 mr-1" />Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-dashed">
                <CardContent className="py-12 text-center text-muted-foreground text-sm">
                  <Shield className="w-8 h-8 mx-auto mb-3 text-muted-foreground/30" />
                  Select an account from the queue to review
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
