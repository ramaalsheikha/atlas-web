import { AlertTriangle, CheckCircle2, Info, Sparkles, XCircle, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mergePatches, type EligibilityIssueSeverity, type EligibilityPatch, type EligibilityResult } from "@/lib/eligibility-recommendations";

const SEVERITY_STYLE: Record<EligibilityIssueSeverity, { icon: typeof AlertTriangle; wrap: string; chip: string; label: string; text: string }> = {
  error: {
    icon: XCircle,
    wrap: "border-red-500/30 bg-red-500/5",
    chip: "border-red-500/40 text-red-600 bg-red-500/10",
    label: "Conflict",
    text: "text-red-600",
  },
  warning: {
    icon: AlertTriangle,
    wrap: "border-amber-500/30 bg-amber-500/5",
    chip: "border-amber-500/40 text-amber-600 bg-amber-500/10",
    label: "Review",
    text: "text-amber-600",
  },
  info: {
    icon: Info,
    wrap: "border-blue-500/25 bg-blue-500/5",
    chip: "border-blue-500/40 text-blue-600 bg-blue-500/10",
    label: "Advisory",
    text: "text-blue-600",
  },
};

const VERDICT = {
  blocked: { text: "Rules conflict", cls: "border-red-500/40 text-red-600 bg-red-500/10", icon: XCircle },
  review: { text: "Usable with review", cls: "border-amber-500/40 text-amber-600 bg-amber-500/10", icon: AlertTriangle },
  pass: { text: "Criteria coherent", cls: "border-emerald-500/40 text-emerald-600 bg-emerald-500/10", icon: CheckCircle2 },
} as const;

const factorPct = (v: number) => `${Math.round(v * 100)}%`;

export function EligibilityRecommendationsReport({ result, onApply }: { result: EligibilityResult; onApply: (patch: EligibilityPatch) => void }) {
  const { metrics: m, recommendations, score, verdict, errors, warnings, checksRun } = result;
  const v = VERDICT[verdict];
  const VerdictIcon = v.icon;
  const applicable = recommendations.filter(r => r.patch && r.severity !== "info");

  const metrics = [
    { label: "Breadth index", val: `${m.breadth}/100`, formula: "filter factors × √ sector·geo share" },
    { label: "Active constraints", val: String(m.constraintsActive), formula: "eligibility rules in force" },
    { label: "Sector coverage", val: m.industriesSelected > 0 ? `${m.industriesSelected}/12` : "All", formula: "industries selected" },
    { label: "Geographic coverage", val: m.governoratesSelected > 0 ? `${m.governoratesSelected}/12` : "All", formula: "governorates selected" },
    { label: "Revenue filter", val: factorPct(m.revenueFactor), formula: "pool retained after floor" },
    { label: "Award / revenue floor", val: m.awardToRevenue > 0 ? `${m.awardToRevenue.toFixed(1)}×` : "—", formula: "max award / min revenue" },
  ];

  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-primary/15 flex-wrap">
        <Sparkles className="w-4 h-4 text-primary" />
        <p className="text-sm font-semibold text-primary">Eligibility Recommendations</p>
        <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium flex items-center gap-1 ${v.cls}`}>
          <VerdictIcon className="w-3 h-3" />{v.text}
        </span>
        <div className="ms-auto flex items-center gap-3 text-xs text-muted-foreground">
          <span>{checksRun} checks</span>
          <span className="text-red-600">{errors} conflict</span>
          <span className="text-amber-600">{warnings} review</span>
          <span className="font-semibold text-foreground">Coherence {score}/100</span>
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

      {applicable.length > 1 && (
        <div className="px-4 pb-2">
          <Button size="sm" variant="outline" className="text-xs gap-1.5 h-7"
            onClick={() => onApply(mergePatches(applicable))}>
            <Wand2 className="w-3.5 h-3.5" />Apply all {applicable.length} fixes — advisories stay manual
          </Button>
        </div>
      )}

      <div className="px-4 pb-4 space-y-2">
        {recommendations.length === 0 ? (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-foreground">All {checksRun} eligibility checks passed</p>
              <p className="text-xs text-muted-foreground mt-0.5">Company thresholds, special categories, sector and geographic filters and compliance requirements are mutually consistent.</p>
            </div>
          </div>
        ) : recommendations.map(rec => {
          const style = SEVERITY_STYLE[rec.severity];
          const Icon = style.icon;
          return (
            <div key={rec.id} className={`rounded-lg border p-3 ${style.wrap}`}>
              <div className="flex items-start gap-2">
                <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${style.text}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-semibold text-foreground">{rec.title}</p>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${style.chip}`}>{style.label}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">{rec.id}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{rec.detail}</p>
                  <p className="text-xs text-foreground mt-1.5"><span className="font-medium text-primary">Fix:</span> {rec.fix}</p>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <p className="text-[10px] text-muted-foreground/80">Field: {rec.field}</p>
                    {rec.patch && (
                      <Button size="sm" variant="outline" className="text-[11px] gap-1 h-6 px-2 ms-auto"
                        onClick={() => onApply(rec.patch!)}>
                        <Wand2 className="w-3 h-3" />{rec.patchLabel ?? "Apply"}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
