import { useState } from "react";
import { Link } from "wouter";
import {
  useGetMatchedOpportunities, getGetMatchedOpportunitiesQueryKey,
  useGetMatchExplanation, getGetMatchExplanationQueryKey,
  useAppConfig, getAppConfigQueryKey,
} from "@/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { DollarSign, Users, CheckCircle, XCircle, AlertCircle, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n";
import type { ProviderType } from "@/api";

const TYPE_COLORS: Record<string, string> = {
  loan: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  grant: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  programme: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  government: "bg-amber-500/15 text-amber-400 border-amber-500/30",
};

const PROVIDER_TYPE_KEYS: Record<ProviderType, TranslationKey> = {
  government: "provider_type_government",
  funding_institution: "provider_type_funding_institution",
  bank: "provider_type_bank",
};

function MatchScoreBar({ score, label }: { score: number; label: string }) {
  const color = score >= 90 ? "bg-emerald-500" : score >= 75 ? "bg-emerald-400" : score >= 50 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-bold tabular-nums">{score.toFixed(0)}%</span>
      </div>
      <div className="w-full bg-muted rounded-full h-1.5">
        <div className={`h-1.5 rounded-full transition-all ${color}`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

function EligibilityTag({ met, label }: { met: boolean; label: string }) {
  return (
    <div className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-full ${met ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
      {met ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
      {label}
    </div>
  );
}

function MatchExplanationPanel({ opportunityId }: { opportunityId: string }) {
  const { lang } = useI18n();
  const { data, isLoading, isError } = useGetMatchExplanation(opportunityId, {
    query: {
      queryKey: getGetMatchExplanationQueryKey(opportunityId),
      staleTime: Infinity,
      retry: false,
    },
  });

  if (isLoading) {
    return (
      <div className="rounded-md border border-primary/20 bg-primary/5 p-3 space-y-2">
        <div className="flex items-center gap-2 text-xs text-primary">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          {lang === "ar" ? "يكتب المحلل الذكي التقييم…" : "AI analyst is writing the assessment…"}
        </div>
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-3 w-3/5" />
      </div>
    );
  }

  if (isError || !data || !data.aiAvailable) {
    return (
      <div className="rounded-md border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
        {lang === "ar" ? "تعذر توليد التحليل حالياً. حاول مرة أخرى." : "AI explanation is unavailable right now. Try again."}
      </div>
    );
  }

  const why = lang === "ar" && data.whyAr ? data.whyAr : data.whyEn;
  const improvements = lang === "ar" && data.improveAr.length > 0 ? data.improveAr : data.improveEn;

  return (
    <div className="rounded-md border border-primary/20 bg-primary/5 p-3 space-y-3">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-primary mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          {lang === "ar" ? "لماذا تطابقت مع هذه الفرصة" : "Why you matched"}
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{why}</p>
      </div>
      {improvements.length > 0 && (
        <div>
          <div className="text-xs font-semibold text-foreground mb-1">
            {lang === "ar" ? "ما الذي يمكن تحسينه" : "What to improve"}
          </div>
          <ul className="space-y-1">
            {improvements.map((item, i) => (
              <li key={i} className="text-xs text-muted-foreground flex gap-1.5">
                <span className="text-primary">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function MatchedDealsPanel({ companyId }: { companyId: number }) {
  const { lang, t } = useI18n();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: appConfig } = useAppConfig({ query: { queryKey: getAppConfigQueryKey() } });
  const aiEnabled = appConfig?.aiEnabled !== false;

  const { data: matches, isLoading } = useGetMatchedOpportunities(companyId, {
    query: { enabled: !!companyId, queryKey: getGetMatchedOpportunitiesQueryKey(companyId) }
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-64" />)}
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <Card className="flex items-center justify-center py-20">
        <div className="text-center text-muted-foreground">
          <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p>{lang === "ar" ? "لا توجد فرص مطابقة" : "No matching opportunities found"}</p>
          <p className="text-xs mt-1">
            {lang === "ar"
              ? "حسّن الهوية المالية وتقييم ESG لفتح فرص أكثر"
              : "Improve your financial identity and ESG rating to unlock more opportunities"}
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {lang === "ar"
          ? `${matches.length} فرصة مطابقة لملفك`
          : `${matches.length} opportunities matched to your profile`}
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {matches.map(match => (
          <Card key={match.id} className={`hover:border-primary/30 transition-all ${match.matchScore >= 90 ? "border-emerald-500/20" : ""}`}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-sm leading-tight line-clamp-2">{match.title}</CardTitle>
                  <CardDescription className="mt-1 text-xs">
                    {match.provider}
                    {match.providerType && (
                      <span className="ms-2 text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                        {t(PROVIDER_TYPE_KEYS[match.providerType])}
                      </span>
                    )}
                  </CardDescription>
                </div>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border flex-shrink-0 ${TYPE_COLORS[match.type.toLowerCase()] ?? ""}`}>
                  {match.type}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <MatchScoreBar score={match.matchScore} label={match.matchLabel} />

              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="font-semibold">{match.currency} {match.amountLabel}</span>
                </div>
                {match.applicantCount > 0 && (
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Users className="w-3.5 h-3.5" />
                    <span>{match.applicantCount} {lang === "ar" ? "متقدم" : "applicants"}</span>
                  </div>
                )}
              </div>

              {match.criteria.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {match.criteria.map((criterion, i) => (
                    <EligibilityTag
                      key={i}
                      met={criterion.met}
                      label={lang === "ar" && criterion.labelAr ? criterion.labelAr : criterion.label}
                    />
                  ))}
                </div>
              )}

              <div className="text-xs text-muted-foreground">
                <div>
                  {lang === "ar" ? "احتمالية الموافقة:" : "Approval probability:"}{" "}
                  <span className="font-semibold text-foreground">{match.approvalProbability}%</span>
                </div>
                {match.approvalProbabilityStatus === "illustrative_not_calibrated" && (
                  <p className="mt-1 text-[11px] leading-snug text-muted-foreground/80">
                    {lang === "ar"
                      ? match.approvalProbabilityNoteAr ?? "احتمالية إرشادية - غير معايرة للإنتاج."
                      : match.approvalProbabilityNote ?? "Illustrative Probability - Not Production Calibrated."}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                {aiEnabled ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs text-primary"
                    onClick={() => setExpandedId(expandedId === match.id ? null : match.id)}
                  >
                    <Sparkles className="w-3 h-3 me-1" />
                    {lang === "ar" ? "لماذا تطابقت؟" : "Why matched?"}
                    {expandedId === match.id ? <ChevronUp className="w-3 h-3 ms-1" /> : <ChevronDown className="w-3 h-3 ms-1" />}
                  </Button>
                ) : <div />}
                <Link href={`/marketplace/${match.id}`}>
                  <Button size="sm" variant="outline" className="h-7 text-xs">
                    {lang === "ar" ? "عرض وتقديم" : "View & Apply"}
                  </Button>
                </Link>
              </div>

              {expandedId === match.id && <MatchExplanationPanel opportunityId={match.id} />}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
