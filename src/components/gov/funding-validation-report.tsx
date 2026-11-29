import { AlertTriangle, CheckCircle2, Info, ShieldCheck, XCircle } from "lucide-react";
import type { FundingIssueSeverity, FundingValidationResult } from "@/lib/funding-validation";

const SEVERITY_STYLE: Record<FundingIssueSeverity, { icon: typeof AlertTriangle; wrap: string; chip: string; label: string }> = {
  error: {
    icon: XCircle,
    wrap: "border-red-500/30 bg-red-500/5",
    chip: "border-red-500/40 text-red-600 bg-red-500/10",
    label: "Blocking",
  },
  warning: {
    icon: AlertTriangle,
    wrap: "border-amber-500/30 bg-amber-500/5",
    chip: "border-amber-500/40 text-amber-600 bg-amber-500/10",
    label: "Review",
  },
  info: {
    icon: Info,
    wrap: "border-blue-500/25 bg-blue-500/5",
    chip: "border-blue-500/40 text-blue-600 bg-blue-500/10",
    label: "Advisory",
  },
};

const VERDICT = {
  blocked: { text: "Cannot publish", cls: "border-red-500/40 text-red-600 bg-red-500/10", icon: XCircle },
  review: { text: "Publishable with review", cls: "border-amber-500/40 text-amber-600 bg-amber-500/10", icon: AlertTriangle },
  pass: { text: "Structure consistent", cls: "border-emerald-500/40 text-emerald-600 bg-emerald-500/10", icon: CheckCircle2 },
} as const;

const jod = (v: number) => `JOD ${Math.round(v).toLocaleString("en-US")}`;

export function FundingValidationReport({ result }: { result: FundingValidationResult }) {
  const { metrics: m, issues, score, verdict, errors, warnings, checksRun } = result;
  const v = VERDICT[verdict];
  const VerdictIcon = v.icon;

  const metrics = [
    { label: "Implied beneficiaries", val: m.impliedBeneficiaries > 0 ? String(m.impliedBeneficiaries) : "—", formula: "budget / max award" },
    { label: "Committed ceiling", val: m.committedCeiling > 0 ? jod(m.committedCeiling) : "—", formula: "beneficiaries × max award" },
    { label: "Residual", val: m.budget > 0 ? jod(m.residual) : "—", formula: "budget - committed ceiling" },
    { label: "Budget utilisation", val: m.budget > 0 ? `${(m.utilisation * 100).toFixed(1)}%` : "—", formula: "committed ceiling / budget" },
    { label: "Average grant", val: m.averageGrant > 0 ? jod(m.averageGrant) : "—", formula: "budget / beneficiaries" },
    { label: "Award spread", val: m.spreadRatio > 0 ? `${m.spreadRatio.toFixed(1)}×` : "—", formula: "max award / min award" },
  ];

  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-primary/15 flex-wrap">
        <ShieldCheck className="w-4 h-4 text-primary" />
        <p className="text-sm font-semibold text-primary">Funding Structure Validation</p>
        <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium flex items-center gap-1 ${v.cls}`}>
          <VerdictIcon className="w-3 h-3" />{v.text}
        </span>
        <div className="ms-auto flex items-center gap-3 text-xs text-muted-foreground">
          <span>{checksRun} checks</span>
          <span className="text-red-600">{errors} blocking</span>
          <span className="text-amber-600">{warnings} review</span>
          <span className="font-semibold text-foreground">Consistency {score}/100</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 px-4 py-3">
        {metrics.map(({ label, val, formula }) => (
          <div key={label} className="bg-card rounded-lg p-2.5 border border-border">
            <p className="text-sm font-bold text-foreground truncate" title={val}>{val}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{label}</p>
            <p className="text-[9px] text-muted-foreground/70 mt-1 leading-tight">{formula}</p>
          </div>
        ))}
      </div>

      <div className="px-4 pb-4 space-y-2">
        {issues.length === 0 ? (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-foreground">All {checksRun} consistency checks passed</p>
              <p className="text-xs text-muted-foreground mt-0.5">Budget, award band, beneficiary ceiling, disbursement and repayment terms are mutually consistent.</p>
            </div>
          </div>
        ) : issues.map(issue => {
          const style = SEVERITY_STYLE[issue.severity];
          const Icon = style.icon;
          return (
            <div key={issue.id} className={`rounded-lg border p-3 ${style.wrap}`}>
              <div className="flex items-start gap-2">
                <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${issue.severity === "error" ? "text-red-600" : issue.severity === "warning" ? "text-amber-600" : "text-blue-600"}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-semibold text-foreground">{issue.title}</p>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${style.chip}`}>{style.label}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">{issue.id}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{issue.detail}</p>
                  <p className="text-xs text-foreground mt-1.5"><span className="font-medium text-primary">Fix:</span> {issue.fix}</p>
                  <p className="text-[10px] text-muted-foreground/80 mt-1">Field: {issue.field}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
