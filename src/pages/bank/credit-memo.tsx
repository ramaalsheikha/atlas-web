import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreditMemo, getCreditMemoQueryKey,
  useUpdateApplication, getListApplicationsQueryKey,
  useGenerateCreditMemoNarrative,
  useAppConfig, getAppConfigQueryKey,
} from "@/api";
import type { CreditMemoNarrative } from "@/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n";
import {
  CheckCircle2, XCircle, AlertTriangle, ChevronLeft,
  Leaf, Printer, AlertCircle, Info,
} from "lucide-react";

type Section = "overview" | "financial" | "credit" | "esg" | "risk" | "recommendation" | "ai-memo" | "notes";

const SECTIONS: { id: Section; label: string }[] = [
  { id: "overview", label: "Company Overview" },
  { id: "financial", label: "Financial Analysis" },
  { id: "credit", label: "Credit Assessment" },
  { id: "esg", label: "ESG & Carbon" },
  { id: "risk", label: "Risk Factors" },
  { id: "recommendation", label: "Funding Recommendation" },
  { id: "ai-memo", label: "AI Credit Memo" },
  { id: "notes", label: "Officer Decision" },
];

const RATIO_LABELS: Record<string, { label: string; suffix?: string }> = {
  current_ratio: { label: "Current Ratio" },
  debt_ratio: { label: "Debt Ratio" },
  dscr: { label: "DSCR (estimated, debt service ≈ 20% of liabilities)" },
  net_margin: { label: "Net Profit Margin", suffix: "%" },
  roe: { label: "Return on Equity (ROE)", suffix: "%" },
  debt_to_equity: { label: "Debt-to-Equity Ratio" },
};

function riskTone(level: string): "low" | "medium" | "high" {
  const value = level.toLowerCase();
  return value === "low" || value === "medium" ? value : "high";
}

function Metric({ label, value, sub, color = "text-foreground" }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
      <p className={`text-lg font-bold tabular-nums ${color}`}>{value}</p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

function RatioRow({ label, value, benchmark, status }: { label: string; value: string; benchmark: string; status: string }) {
  const statusColor = status === "good" ? "text-emerald-400" : status === "ok" ? "text-amber-400" : "text-red-400";
  const StatusIcon = status === "good" ? CheckCircle2 : status === "ok" ? AlertCircle : XCircle;
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-border/40 last:border-0">
      <StatusIcon className={`w-3.5 h-3.5 flex-shrink-0 ${statusColor}`} />
      <span className="text-sm flex-1 text-muted-foreground">{label}</span>
      <span className={`text-sm font-semibold tabular-nums ${statusColor}`}>{value}</span>
      <span className="text-xs text-muted-foreground/60 w-28 text-right">Benchmark: {benchmark}</span>
    </div>
  );
}

function StrengthRisk({ items, type }: { items: string[]; type: "strength" | "risk" }) {
  const Icon = type === "strength" ? CheckCircle2 : AlertTriangle;
  const color = type === "strength" ? "text-emerald-400" : "text-red-400";
  const bg = type === "strength" ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/20";
  return (
    <ul className={`rounded-lg border p-3 space-y-1.5 ${bg}`}>
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2 text-sm">
          <Icon className={`w-3.5 h-3.5 flex-shrink-0 mt-0.5 ${color}`} />
          <span className="text-muted-foreground">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function EditableList({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <p className="text-xs font-semibold text-foreground mb-1">{label}</p>
      <textarea
        className="w-full h-32 p-3 rounded-lg bg-muted/30 border border-border text-sm text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary leading-relaxed"
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    </div>
  );
}

function AiMemoSection({ applicationId }: { applicationId: number }) {
  const { lang } = useI18n();
  const generate = useGenerateCreditMemoNarrative();
  const [narrative, setNarrative] = useState<CreditMemoNarrative | null>(null);
  const [summary, setSummary] = useState("");
  const [covenants, setCovenants] = useState("");
  const [risks, setRisks] = useState("");
  const [recommendation, setRecommendation] = useState("");

  const isArabic = lang === "ar";

  const applyLanguage = (data: CreditMemoNarrative, arabic: boolean) => {
    setSummary(arabic ? data.borrowerSummaryAr : data.borrowerSummaryEn);
    setCovenants((arabic ? data.covenantsAr : data.covenantsEn).join("\n"));
    setRisks((arabic ? data.keyRisksAr : data.keyRisksEn).join("\n"));
    setRecommendation(arabic ? data.recommendationAr : data.recommendationEn);
  };

  const handleGenerate = () => {
    generate.mutate({ applicationId }, {
      onSuccess: (data) => {
        setNarrative(data);
        if (data.aiAvailable) applyLanguage(data, isArabic);
      },
    });
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-sm">{isArabic ? "Credit Memo — مذكرة الائتمان الذكية" : "AI Credit Memo"}</CardTitle>
          <div className="flex items-center gap-2">
            {narrative?.aiAvailable && (
              <>
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => applyLanguage(narrative, false)}>EN</Button>
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => applyLanguage(narrative, true)}>عربي</Button>
              </>
            )}
            <Button size="sm" className="h-8" disabled={generate.isPending} onClick={handleGenerate}>
              {generate.isPending
                ? (isArabic ? "جارٍ التوليد…" : "Generating…")
                : narrative
                  ? (isArabic ? "إعادة التوليد" : "Regenerate")
                  : (isArabic ? "توليد Credit Memo بالذكاء الاصطناعي" : "Generate AI Credit Memo")}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pb-5">
        {generate.isPending && (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/6" />
            <p className="text-xs text-muted-foreground">
              {isArabic
                ? "يكتب المحلل الذكي المذكرة من بيانات الشركة الحقيقية…"
                : "The AI analyst is drafting the memo from the company's real data…"}
            </p>
          </div>
        )}
        {!generate.isPending && !narrative && (
          <p className="text-xs text-muted-foreground">
            {isArabic
              ? "يولّد هذا القسم ملخص المقترض، والـ covenants المقترحة، والمخاطر الرئيسية، والتوصية — من الأرقام المحسوبة في هذه المذكرة. جميع الحقول قابلة للتعديل قبل الطباعة."
              : "Generates the borrower summary, proposed covenants, key risks and recommendation from the computed figures in this memo. All fields stay editable before printing."}
          </p>
        )}
        {narrative && !narrative.aiAvailable && (
          <p className="text-xs text-red-400">
            {isArabic ? "تعذر توليد المذكرة حالياً. حاول مرة أخرى." : "AI narrative is unavailable right now. Try again."}
          </p>
        )}
        {narrative?.aiAvailable && !generate.isPending && (
          <div className="space-y-4" dir={isArabic ? "rtl" : "ltr"}>
            <EditableList
              label={isArabic ? "ملخص المقترض" : "Borrower Summary"}
              value={summary}
              onChange={setSummary}
            />
            <EditableList
              label={isArabic ? "الشروط والـ Covenants المقترحة (سطر لكل بند)" : "Proposed Covenants & Conditions (one per line)"}
              value={covenants}
              onChange={setCovenants}
            />
            <EditableList
              label={isArabic ? "المخاطر الرئيسية (سطر لكل بند)" : "Key Risks & Mitigants (one per line)"}
              value={risks}
              onChange={setRisks}
            />
            <EditableList
              label={isArabic ? "التوصية" : "Recommendation"}
              value={recommendation}
              onChange={setRecommendation}
            />
            <p className="text-xs text-muted-foreground">
              {isArabic
                ? "المحتوى مولد من الأرقام المحسوبة في المنصة ومسجل في سجل التدقيق."
                : "Content is generated from platform-computed figures and logged in the audit trail."}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function CreditMemo() {
  const { t } = useI18n();
  const [, params] = useRoute("/bank/credit-memo/:id");
  const applicationId = params?.id ? parseInt(params.id) : undefined;
  const [activeSection, setActiveSection] = useState<Section>("overview");
  const [officerNotes, setOfficerNotes] = useState("");
  const [decisionResult, setDecisionResult] = useState("");
  const queryClient = useQueryClient();
  const { data: appConfig } = useAppConfig({ query: { queryKey: getAppConfigQueryKey() } });
  const aiEnabled = appConfig?.aiEnabled !== false;
  const sections = aiEnabled ? SECTIONS : SECTIONS.filter(s => s.id !== "ai-memo");

  const { data: memo, isLoading, isError, error } = useCreditMemo(applicationId, {
    query: { queryKey: getCreditMemoQueryKey(applicationId) }
  });
  const updateApp = useUpdateApplication();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
      </div>
    );
  }

  if (isError || !memo) {
    return (
      <Card className="flex flex-col items-center justify-center py-16 gap-3">
        <AlertTriangle className="w-8 h-8 text-muted-foreground opacity-30" />
        <p className="text-sm text-muted-foreground">{error?.message ?? "Could not load the credit memo."}</p>
        <Link href="/bank/applications">
          <Button variant="outline" size="sm" className="gap-1.5"><ChevronLeft className="w-4 h-4" />Back to applications</Button>
        </Link>
      </Card>
    );
  }

  const { company, application, financial, credit, esg, recommendation } = memo;
  const decision = recommendation.decision.toLowerCase();
  const decisionTone = decision === "approve" ? "emerald" : decision === "review" ? "amber" : "red";
  const recRisk = riskTone(recommendation.riskCategory);
  const creditRisk = riskTone(credit.riskCategory);
  const canDecide = application.status === "submitted" || application.status === "under_review";

  function submitDecision(status: "approved" | "rejected" | "under_review") {
    if (!applicationId) return;
    updateApp.mutate({ id: applicationId, data: { status, reviewNotes: officerNotes || undefined } }, {
      onSuccess: updated => {
        setDecisionResult(`Application moved to ${updated.status.replace("_", " ")}.`);
        queryClient.invalidateQueries({ queryKey: getCreditMemoQueryKey(applicationId) });
        queryClient.invalidateQueries({ queryKey: getListApplicationsQueryKey({}) });
      },
      onError: err => setDecisionResult(err instanceof Error ? err.message : "The decision could not be saved."),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/bank/applications">
            <Button variant="ghost" size="sm" className="gap-1.5 h-8">
              <ChevronLeft className="w-4 h-4" /> Back
            </Button>
          </Link>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight">{t("org_credit_memo_title")} — {company.name}</h1>
            <p className="text-xs text-muted-foreground">Ref: {memo.reference} · Generated {new Date(memo.generatedAt).toLocaleDateString("en-JO")}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={() => window.print()}><Printer className="w-3.5 h-3.5" />Print</Button>
        </div>
      </div>

      <Card className={`border-2 ${
        decisionTone === "emerald" ? "border-emerald-500/40 bg-emerald-500/5" :
        decisionTone === "amber" ? "border-amber-500/40 bg-amber-500/5" :
        "border-red-500/40 bg-red-500/5"
      }`}>
        <CardContent className="p-5">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${
                decisionTone === "emerald" ? "bg-emerald-500/15" :
                decisionTone === "amber" ? "bg-amber-500/15" : "bg-red-500/15"
              }`}>
                {decision === "approve" ? <CheckCircle2 className="w-8 h-8 text-emerald-400" /> :
                 decision === "review" ? <AlertTriangle className="w-8 h-8 text-amber-400" /> :
                 <XCircle className="w-8 h-8 text-red-400" />}
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">AI Recommendation</p>
                <p className={`text-3xl font-bold capitalize ${
                  decisionTone === "emerald" ? "text-emerald-400" :
                  decisionTone === "amber" ? "text-amber-400" : "text-red-400"
                }`}>{decision}</p>
                <p className="text-xs text-muted-foreground mt-0.5">AI Confidence: {recommendation.confidence.toFixed(0)}%</p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              <Metric label="Recommended Amount" value={`JOD ${recommendation.recommendedAmount.toLocaleString()}`} />
              <Metric label="Suggested Tenor" value={`${recommendation.tenorMonths} months`} />
              <Metric label="Grace Period" value={`${recommendation.graceMonths} months`} />
              <Metric label="Risk Category" value={recommendation.riskCategory.charAt(0).toUpperCase() + recommendation.riskCategory.slice(1)}
                color={recRisk === "low" ? "text-emerald-400" : recRisk === "medium" ? "text-amber-400" : "text-red-400"} />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Financial Identity", value: Math.round(credit.financialScore), color: "var(--chart-1)" },
              { label: "Credit", value: Math.round(credit.creditScore), color: "var(--chart-2)" },
              { label: "Funding Readiness", value: Math.round(company.fundingReadinessScore), color: "var(--chart-3)" },
              { label: "ESG", value: Math.round(esg.overallScore), color: "var(--chart-4)" },
            ].map(s => (
              <div key={s.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">{s.label}</span>
                  <span className="font-semibold" style={{ color: s.color }}>{s.value}/100</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted">
                  <div className="h-1.5 rounded-full" style={{ background: s.color, width: `${s.value}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-6 text-xs text-muted-foreground border-t border-border/40 pt-3 flex-wrap">
            <span>Probability of Default (PD): <strong className="text-foreground">{credit.probabilityOfDefault.toFixed(1)}%</strong></span>
            <span>Loss Given Default (LGD): <strong className="text-foreground">{credit.lossGivenDefault.toFixed(0)}%</strong></span>
            <span>Expected Loss (EL): <strong className="text-foreground">JOD {credit.expectedLoss.toLocaleString()}</strong></span>
            <span>Funding Capacity: <strong className="text-foreground">JOD {credit.fundingCapacityEstimate.toLocaleString()}</strong></span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-sm font-semibold mb-2 text-emerald-400 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" />Key Strengths</p>
          <StrengthRisk items={memo.strengths.length ? memo.strengths : ["No specific strengths identified"]} type="strength" />
        </div>
        <div>
          <p className="text-sm font-semibold mb-2 text-red-400 flex items-center gap-1.5"><AlertTriangle className="w-4 h-4" />Key Risks</p>
          <StrengthRisk items={memo.riskFactors.filter(r => riskTone(r.level) !== "low").map(r => `${r.category}: ${r.detail}`).slice(0, 6).length
            ? memo.riskFactors.filter(r => riskTone(r.level) !== "low").map(r => `${r.category}: ${r.detail}`).slice(0, 6)
            : ["Standard sector risks apply"]} type="risk" />
        </div>
      </div>

      <div>
        <div className="flex gap-1 overflow-x-auto pb-1 mb-4 scrollbar-none">
          {sections.map(s => (
            <button key={s.id} onClick={() => setActiveSection(s.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                activeSection === s.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}>{s.label}</button>
          ))}
        </div>

        {activeSection === "overview" && (
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-sm">Company Overview</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-5">
              <div><p className="text-xs text-muted-foreground">Company Name</p><p className="text-sm font-medium">{company.name}</p></div>
              <div><p className="text-xs text-muted-foreground">Registration No.</p><p className="text-sm font-medium">{company.registrationNumber || "N/A"}</p></div>
              <div><p className="text-xs text-muted-foreground">Legal Structure</p><p className="text-sm font-medium">{company.companyType ?? "N/A"}</p></div>
              <div><p className="text-xs text-muted-foreground">Industry</p><p className="text-sm font-medium">{company.industry}</p></div>
              <div><p className="text-xs text-muted-foreground">Governorate</p><p className="text-sm font-medium">{company.governorate}</p></div>
              <div><p className="text-xs text-muted-foreground">Year Established</p><p className="text-sm font-medium">{company.foundedYear ?? "N/A"}</p></div>
              <div><p className="text-xs text-muted-foreground">Employees</p><p className="text-sm font-medium">{company.employeeCount ?? "N/A"}</p></div>
              <div><p className="text-xs text-muted-foreground">Annual Revenue</p><p className="text-sm font-medium">{company.annualRevenue != null ? `JOD ${(company.annualRevenue / 1000).toFixed(0)}K` : "N/A"}</p></div>
              <div><p className="text-xs text-muted-foreground">Verification Status</p>
                <p className={`text-sm font-medium ${company.verificationStatus === "verified" ? "text-emerald-400" : "text-amber-400"}`}>
                  {company.verificationStatus === "verified" ? "Fully Verified" : company.verificationStatus.replace("_", " ")}
                </p>
              </div>
              <div className="col-span-2 md:col-span-3">
                <p className="text-xs text-muted-foreground mb-1">Business Description</p>
                <p className="text-sm text-muted-foreground">{company.description ?? "No description provided."}</p>
              </div>
              <div className="col-span-2 md:col-span-3 p-3 rounded-lg bg-muted/40 border">
                <p className="text-xs text-muted-foreground mb-2">Application Under Review</p>
                <div className="flex items-center gap-6 text-sm flex-wrap">
                  <span>{application.opportunityTitle}</span>
                  <span className="text-muted-foreground">{application.currency} {application.requestedAmount.toLocaleString()}</span>
                  <span className="text-muted-foreground capitalize">{application.type}</span>
                  <span className={`px-2 py-0.5 rounded text-xs border ${
                    application.status === "approved" ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10" :
                    application.status === "under_review" ? "border-purple-500/30 text-purple-400 bg-purple-500/10" :
                    "border-border text-muted-foreground"
                  }`}>{application.status.replace("_", " ")}</span>
                  <span className="text-xs text-muted-foreground">AI Risk {application.aiRiskScore.toFixed(0)}/100</span>
                </div>
                {application.purpose && <p className="text-xs text-muted-foreground mt-2">Purpose: {application.purpose}</p>}
              </div>
            </CardContent>
          </Card>
        )}

        {activeSection === "financial" && (
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Income & Balance Sheet Snapshot</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-5">
                <Metric label="Annual Revenue" value={`JOD ${(financial.revenue / 1000).toFixed(0)}K`} />
                <Metric label="Net Profit" value={`JOD ${(financial.netProfit / 1000).toFixed(0)}K`} color={financial.netProfit > 0 ? "text-emerald-400" : "text-red-400"} />
                <Metric label="Total Assets" value={`JOD ${(financial.totalAssets / 1000).toFixed(0)}K`} />
                <Metric label="Total Liabilities" value={`JOD ${(financial.totalLiabilities / 1000).toFixed(0)}K`} />
                <Metric label="Shareholders' Equity" value={`JOD ${(financial.equity / 1000).toFixed(0)}K`} color="text-primary" />
                <Metric label="Operating Cash Flow" value={`JOD ${(financial.cashFlow / 1000).toFixed(0)}K`} color={financial.cashFlow > 0 ? "text-emerald-400" : "text-red-400"} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Financial Ratios</CardTitle></CardHeader>
              <CardContent className="pb-2">
                {financial.ratios.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4 text-center">No ratio data available</p>
                ) : financial.ratios.map(r => {
                  const meta = RATIO_LABELS[r.name] ?? { label: r.name.replace(/_/g, " ") };
                  return (
                    <RatioRow key={r.name} label={meta.label}
                      value={`${r.value.toFixed(2)}${meta.suffix ?? ""}`}
                      benchmark={r.benchmark} status={r.status} />
                  );
                })}
              </CardContent>
            </Card>
            {financial.aiInsights && (
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-4 flex items-start gap-2">
                  <Info className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-primary mb-1">AI Financial Commentary</p>
                    <p className="text-xs text-muted-foreground">{financial.aiInsights}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {activeSection === "credit" && (
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Internal Credit Profile</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-6 pb-5">
              <Metric label="AI Credit" value={`${credit.creditScore.toFixed(0)}/100`}
                color={credit.creditScore >= 75 ? "text-emerald-400" : credit.creditScore >= 55 ? "text-amber-400" : "text-red-400"} />
              <Metric label="Internal Risk Rating" value={`${credit.riskCategory.charAt(0).toUpperCase() + credit.riskCategory.slice(1)} Risk`}
                color={creditRisk === "low" ? "text-emerald-400" : creditRisk === "medium" ? "text-amber-400" : "text-red-400"} />
              <Metric label="Probability of Default" value={`${credit.probabilityOfDefault.toFixed(1)}%`}
                color={credit.probabilityOfDefault <= 5 ? "text-emerald-400" : credit.probabilityOfDefault <= 10 ? "text-amber-400" : "text-red-400"} />
              <Metric label="Loss Given Default" value={`${credit.lossGivenDefault.toFixed(0)}%`} />
              <Metric label="Expected Loss" value={`JOD ${credit.expectedLoss.toLocaleString()}`} />
              <Metric label="Funding Capacity Est." value={`JOD ${credit.fundingCapacityEstimate.toLocaleString()}`} />
            </CardContent>
          </Card>
        )}

        {activeSection === "esg" && (
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">ESG Assessment</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-5">
                <Metric label="Overall ESG" value={`${esg.overallScore.toFixed(0)}/100`}
                  color={esg.overallScore >= 75 ? "text-emerald-400" : "text-amber-400"} />
                <Metric label="Environmental" value={`${esg.environmentalScore.toFixed(0)}/100`} color="text-emerald-400" />
                <Metric label="Social" value={`${esg.socialScore.toFixed(0)}/100`} color="text-blue-400" />
                <Metric label="Governance" value={`${esg.governanceScore.toFixed(0)}/100`} color="text-purple-400" />
                <Metric label="ESG Rating" value={esg.rating || "N/A"} />
                <Metric label="Industry Percentile"
                  value={esg.industryPercentile != null ? `${esg.industryPercentile.toFixed(0)}th` : "Insufficient peer observations"} />
                <Metric label="Renewable Energy" value={esg.renewableEnergyPct != null ? `${esg.renewableEnergyPct.toFixed(0)}%` : "N/A"} color="text-emerald-400" />
                <Metric label="Board Independence" value={esg.boardIndependencePct != null ? `${esg.boardIndependencePct.toFixed(0)}%` : "N/A"} />
              </CardContent>
            </Card>
            {esg.carbon && (
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm">Carbon Accounting ({esg.carbon.year})</CardTitle></CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-5">
                  <Metric label="Total Emissions" value={`${esg.carbon.totalEmissions.toFixed(1)} tCO2e`} />
                  <Metric label="Scope 1 (Direct)" value={`${esg.carbon.scope1Emissions.toFixed(1)} tCO2e`} />
                  <Metric label="Scope 2 (Energy)" value={`${esg.carbon.scope2Emissions.toFixed(1)} tCO2e`} />
                  <Metric label="Scope 3 (Value Chain)" value={`${esg.carbon.scope3Emissions.toFixed(1)} tCO2e`} />
                  <Metric label="Net Zero Target" value={esg.carbon.netZeroTarget ? `Year ${esg.carbon.netZeroTarget}` : "Not Set"} />
                  <Metric label="Net Zero Progress" value={`${esg.carbon.netZeroProgress.toFixed(0)}%`}
                    color={esg.carbon.netZeroProgress >= 50 ? "text-emerald-400" : "text-amber-400"} />
                  <Metric label="YoY Reduction" value={esg.carbon.reductionFromPriorYear != null ? `${esg.carbon.reductionFromPriorYear.toFixed(1)}%` : "N/A"}
                    color={(esg.carbon.reductionFromPriorYear ?? 0) > 0 ? "text-emerald-400" : "text-red-400"} />
                </CardContent>
              </Card>
            )}
            {!esg.carbon && (
              <Card className="bg-muted/20">
                <CardContent className="p-4 flex items-center gap-2 text-xs text-muted-foreground">
                  <Leaf className="w-4 h-4 flex-shrink-0" />
                  No carbon accounting record submitted by this company yet.
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {activeSection === "risk" && (
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Risk Factors Assessment</CardTitle></CardHeader>
            <CardContent className="space-y-3 pb-5">
              {memo.riskFactors.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">No risk factors reported</p>
              ) : memo.riskFactors.map((r, i) => {
                const tone = riskTone(r.level);
                return (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg border border-border/50">
                    <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${tone === "low" ? "bg-emerald-400" : tone === "medium" ? "bg-amber-400" : "bg-red-400"}`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-medium">{r.category}</p>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border capitalize ${tone === "low" ? "border-emerald-500/30 text-emerald-400" : tone === "medium" ? "border-amber-500/30 text-amber-400" : "border-red-500/30 text-red-400"}`}>{r.level}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{r.detail}</p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {activeSection === "recommendation" && (
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Funding Recommendation</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-6 pb-5">
              <Metric label="Recommended Amount" value={`JOD ${recommendation.recommendedAmount.toLocaleString()}`} color="text-primary" />
              <Metric label="Suggested Tenor" value={`${recommendation.tenorMonths} months`} />
              <Metric label="Grace Period" value={`${recommendation.graceMonths} months`} />
              <Metric label="Suggested Rate" value={`${recommendation.interestRate.toFixed(1)}% p.a.`} sub="Fixed rate, JOD-denominated" />
              <Metric label="Monthly Installment" value={`JOD ${recommendation.monthlyInstallment.toLocaleString()}`} />
              <Metric label="Total Cost of Finance" value={`JOD ${recommendation.totalCostOfFinance.toLocaleString()}`} />
            </CardContent>
          </Card>
        )}

        {activeSection === "ai-memo" && aiEnabled && <AiMemoSection applicationId={application.id} />}

        {activeSection === "notes" && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Officer Notes & Decision</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pb-5">
              <div>
                <p className="text-xs text-muted-foreground mb-2">Add your assessment notes (saved to the application review trail)</p>
                <textarea
                  className="w-full h-40 p-3 rounded-lg bg-muted/30 border border-border text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Enter analysis notes, conditions observed, risk comments, or recommendation rationale..."
                  value={officerNotes}
                  onChange={e => setOfficerNotes(e.target.value)}
                />
              </div>
              {canDecide ? (
                <div className="flex gap-3 flex-wrap">
                  {application.status === "under_review" && (
                    <Button className="gap-1.5 bg-emerald-600 hover:bg-emerald-700" disabled={updateApp.isPending}
                      onClick={() => submitDecision("approved")}>
                      <CheckCircle2 className="w-4 h-4" />Approve
                    </Button>
                  )}
                  {application.status === "submitted" && (
                    <Button variant="outline" className="gap-1.5 border-purple-500/30 text-purple-400 hover:bg-purple-500/10" disabled={updateApp.isPending}
                      onClick={() => submitDecision("under_review")}>
                      <AlertTriangle className="w-4 h-4" />Move to Review
                    </Button>
                  )}
                  <Button variant="outline" className="gap-1.5 border-red-500/30 text-red-400 hover:bg-red-500/10" disabled={updateApp.isPending}
                    onClick={() => submitDecision("rejected")}>
                    <XCircle className="w-4 h-4" />Reject
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  This application is {application.status.replace("_", " ")} — no further decision is available.
                </p>
              )}
              {decisionResult && (
                <p className="text-xs text-foreground bg-muted/40 border border-border rounded-lg px-3 py-2">{decisionResult}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Decisions are logged in the audit trail with timestamp and officer account.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
