import { useRoute, Link } from "wouter";
import {
  useGetApplication, getGetApplicationQueryKey, useUpdateApplication,
  useGetCompany, useGetCompanySummary, useGetFinancialIdentity,
  useGetEsgAssessment, useGetCarbonAccounting,
  getGovDashboardQueryKey, getBankDashboardQueryKey,
} from "@/api";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Briefcase, Building2, Handshake, Target, ChevronDown, ChevronUp, TrendingUp, Leaf, Shield } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { useRole, type UserRole } from "@/context/role-context";
import { useI18n, statusLabel } from "@/lib/i18n";
import { StageTrack, Reveal } from "@/components/pipeline";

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

const TRANSITIONS: Record<string, { label: string; next: string; color: string }[]> = {
  draft: [{ label: "Submit", next: "submitted", color: "default" }],
  submitted: [{ label: "Start Review", next: "under_review", color: "default" }],
  under_review: [
    { label: "Approve", next: "approved", color: "default" },
    { label: "Reject", next: "rejected", color: "destructive" },
  ],
  approved: [{ label: "Mark Disbursed", next: "disbursed", color: "default" }],
  rejected: [],
  disbursed: [],
};

function InfoRow({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
      <span className="text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
      <span className="text-sm font-medium">{value ?? "—"}</span>
    </div>
  );
}

function ScorePill({ label, value }: { label: string; value: number | null | undefined }) {
  return (
    <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50 text-center">
      <p className="text-lg font-bold tabular-nums">{value != null ? value.toFixed(0) : "—"}</p>
      <p className="text-[10px] text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}

function PanelSection({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="pt-4 mt-4 border-t border-border/60 first:pt-0 first:mt-0 first:border-0">
      <p className="text-xs font-semibold flex items-center gap-1.5 text-foreground mb-2">
        <Icon className="w-3.5 h-3.5 text-primary" />{title}
      </p>
      {children}
    </div>
  );
}

function money(v: number | null | undefined): string {
  return v != null ? v.toLocaleString() : "—";
}

function CompanyPanel({ companyId, fallbackName }: { companyId: number; fallbackName: string }) {
  const [expanded, setExpanded] = useState(true);
  const { data: company } = useGetCompany(companyId);
  const { data: summary } = useGetCompanySummary(companyId);
  const { data: financial } = useGetFinancialIdentity(companyId);
  const { data: esg } = useGetEsgAssessment(companyId);
  const { data: carbon } = useGetCarbonAccounting(companyId);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            Company
          </CardTitle>
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => setExpanded(e => !e)}>
            {expanded ? <>Collapse <ChevronUp className="w-3.5 h-3.5" /></> : <>Full company data <ChevronDown className="w-3.5 h-3.5" /></>}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <p className="font-semibold text-base">{company?.name ?? fallbackName}</p>
        {company?.description && <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{company.description}</p>}

        <div className="grid grid-cols-3 gap-2 mt-4">
          <ScorePill label="Financial Identity" value={summary?.financialIdentityScore ?? company?.financialIdentityScore} />
          <ScorePill label="Funding Readiness" value={summary?.fundingReadinessScore ?? company?.fundingReadinessScore} />
          <ScorePill label="ESG" value={summary?.esgScore ?? company?.esgScore} />
        </div>

        {expanded && (
          <div className="mt-4">
            <PanelSection title="Profile" icon={Building2}>
              <InfoRow label="Industry" value={company?.industry} />
              <InfoRow label="Sector" value={company?.sector} />
              <InfoRow label="Company Type" value={company?.companyType} />
              <InfoRow label="Governorate" value={company?.governorate} />
              <InfoRow label="Country" value={company?.country} />
              <InfoRow label="Founded" value={company?.foundedYear} />
              <InfoRow label="Employees" value={company?.employeeCount} />
              <InfoRow label="Annual Revenue" value={company?.annualRevenue != null ? money(company.annualRevenue) : undefined} />
              <InfoRow label="Registration No." value={company?.registrationNumber} />
              <InfoRow label="Verification" value={summary?.verificationProgress != null ? `${summary.verificationProgress}% (${summary.verifiedDocuments}/${summary.requiredDocuments} docs)` : undefined} />
            </PanelSection>

            <PanelSection title="Financial Identity" icon={TrendingUp}>
              {financial ? (
                <>
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <ScorePill label="Overall" value={financial.overallScore} />
                    <ScorePill label="Credit" value={financial.creditScore} />
                    <ScorePill label="Risk" value={financial.riskScore} />
                  </div>
                  <InfoRow label="Liquidity" value={financial.liquidityScore} />
                  <InfoRow label="Solvency" value={financial.solvencyScore} />
                  <InfoRow label="Profitability" value={financial.profitabilityScore} />
                  <InfoRow label="Funding Readiness" value={financial.fundingReadiness} />
                  <InfoRow label="Revenue" value={money(financial.revenue)} />
                  <InfoRow label="Net Profit" value={money(financial.netProfit)} />
                  <InfoRow label="Total Assets" value={money(financial.totalAssets)} />
                  <InfoRow label="Total Liabilities" value={money(financial.totalLiabilities)} />
                  <InfoRow label="Cash Flow" value={money(financial.cashFlow)} />
                </>
              ) : <p className="text-xs text-muted-foreground">No financial identity on record.</p>}
            </PanelSection>

            <PanelSection title="ESG" icon={Shield}>
              {esg ? (
                <>
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    <ScorePill label="Overall" value={esg.overallScore} />
                    <ScorePill label="Env." value={esg.environmentalScore} />
                    <ScorePill label="Social" value={esg.socialScore} />
                    <ScorePill label="Gov." value={esg.governanceScore} />
                  </div>
                  <InfoRow label="Rating" value={esg.rating} />
                  <InfoRow label="Industry Percentile" value={esg.industryPercentile != null ? `${esg.industryPercentile}%` : undefined} />
                </>
              ) : <p className="text-xs text-muted-foreground">No ESG assessment on record.</p>}
            </PanelSection>

            <PanelSection title="Carbon" icon={Leaf}>
              {carbon ? (
                <>
                  <InfoRow label="Reporting Year" value={carbon.year} />
                  <InfoRow label="Total Emissions (tCO₂e)" value={money(carbon.totalEmissions)} />
                  <InfoRow label="Scope 1" value={money(carbon.scope1Emissions)} />
                  <InfoRow label="Scope 2" value={money(carbon.scope2Emissions)} />
                  <InfoRow label="Scope 3" value={money(carbon.scope3Emissions)} />
                  <InfoRow label="Net-Zero Progress" value={`${carbon.netZeroProgress}%`} />
                </>
              ) : <p className="text-xs text-muted-foreground">No carbon accounting on record.</p>}
            </PanelSection>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function ApplicationDetail() {
  const [, params] = useRoute("/applications/:id");
  const appId = parseInt(params?.id ?? "0", 10);
  const { role } = useRole();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const updateApplication = useUpdateApplication();
  const [notes, setNotes] = useState("");

  const { data: app, isLoading } = useGetApplication(appId, {
    query: {
      enabled: !!appId,
      queryKey: getGetApplicationQueryKey(appId),
      refetchInterval: 15000,
      refetchOnWindowFocus: true,
    }
  });

  const handleStatusChange = (newStatus: string) => {
    updateApplication.mutate({
      id: appId,
      data: {
        status: newStatus as "draft" | "submitted" | "under_review" | "approved" | "rejected" | "disbursed",
        reviewNotes: notes || undefined,
        ...(newStatus === "approved" ? { approvedAmount: app?.requestedAmount } : {}),
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["applications"] });
        queryClient.invalidateQueries({ queryKey: getGovDashboardQueryKey() });
        queryClient.invalidateQueries({ queryKey: getBankDashboardQueryKey() });
        setNotes("");
      }
    });
  };

  if (isLoading) return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    </div>
  );

  if (!app) return <div className="text-center py-20 text-muted-foreground">Application not found</div>;

  const transitions = TRANSITIONS[app.status] ?? [];

  const flowStages = ["draft", "submitted", "under_review", "approved", "disbursed"];
  const stageIndex = app.status === "rejected"
    ? flowStages.indexOf("under_review")
    : Math.max(0, flowStages.indexOf(app.status));

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href="/applications">
          <button className="p-1.5 rounded-md hover:bg-muted transition-colors">
            <ArrowLeft className="w-4 h-4 text-muted-foreground" />
          </button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-xl font-bold">Application #{app.id}</h1>
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${STATUS_COLORS[app.status]}`}>
              {app.status.replace("_", " ")}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            {format(new Date(app.createdAt), "MMMM d, yyyy")}
          </p>
        </div>
        {(app.status === "approved" || app.status === "disbursed") && DEAL_PREFIX[role] && (
          <Link href={`${DEAL_PREFIX[role]}/deals/${app.id}`}>
            <Button size="sm" className="gap-1.5">
              <Handshake className="w-4 h-4" />
              {t("deal_open_deal_room")}
            </Button>
          </Link>
        )}
      </div>

      <Reveal>
        <Card className="p-5">
          <StageTrack stages={flowStages.map(s => statusLabel(t, s))} current={stageIndex} />
          {app.status === "rejected" && (
            <p className="mt-4 text-xs text-red-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              {statusLabel(t, "rejected")}
            </p>
          )}
        </Card>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Requested Amount</p>
          <p className="text-2xl font-bold tabular-nums">${app.requestedAmount.toLocaleString()} <span className="text-sm font-normal text-muted-foreground">{app.currency}</span></p>
        </Card>
        {app.approvedAmount && (
          <Card className="p-4 border-emerald-500/20 bg-emerald-500/5">
            <p className="text-xs text-muted-foreground mb-1">Approved Amount</p>
            <p className="text-2xl font-bold tabular-nums text-emerald-400">${app.approvedAmount.toLocaleString()}</p>
          </Card>
        )}
        {app.aiRiskScore != null && (
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">AI Risk</p>
            <p className={`text-2xl font-bold tabular-nums ${app.aiRiskScore >= 70 ? "text-emerald-400" : app.aiRiskScore >= 50 ? "text-amber-400" : "text-red-400"}`}>
              {app.aiRiskScore.toFixed(1)}
            </p>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <CompanyPanel companyId={app.companyId} fallbackName={app.companyName ?? `Company #${app.companyId}`} />
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Target className="w-4 h-4" />
              Opportunity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">{app.opportunityTitle ?? `Opportunity #${app.opportunityId}`}</p>
            <InfoRow label="Application Type" value={app.type.charAt(0).toUpperCase() + app.type.slice(1)} />
            <InfoRow label="Purpose" value={app.purpose} />
            <InfoRow label="Submitted" value={app.submittedAt ? format(new Date(app.submittedAt), "MMM d, yyyy") : "Not yet"} />
            <InfoRow label="Last Updated" value={format(new Date(app.updatedAt ?? app.createdAt), "MMM d, yyyy")} />
          </CardContent>
        </Card>
      </div>

      {app.reviewNotes && (
        <Card className="border-muted">
          <CardHeader><CardTitle className="text-sm">Review Notes</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-muted-foreground">{app.reviewNotes}</p></CardContent>
        </Card>
      )}

      {transitions.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Update Status</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              placeholder="Add review notes (optional)..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
            />
            <div className="flex gap-3">
              {transitions.map(t => (
                <Button
                  key={t.next}
                  variant={t.color as "default" | "destructive"}
                  onClick={() => handleStatusChange(t.next)}
                  disabled={updateApplication.isPending}
                  size="sm"
                >
                  {t.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
