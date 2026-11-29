import { useRoute, Link, useLocation } from "wouter";
import { useGetOpportunity, getGetOpportunityQueryKey, useCreateApplication, getListApplicationsQueryKey } from "@/api";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2, Download } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n";
import { useRole } from "@/context/role-context";
import { API_BASE } from "@/lib/api";
import type { ProviderType } from "@/api";

const TYPE_COLORS: Record<string, string> = {
  loan: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  grant: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  programme: "bg-purple-500/15 text-purple-400 border-purple-500/30",
};

const PROVIDER_TYPE_KEYS: Record<ProviderType, TranslationKey> = {
  government: "provider_type_government",
  funding_institution: "provider_type_funding_institution",
  bank: "provider_type_bank",
};

export default function MarketplaceDetail() {
  const { lang, t } = useI18n();
  const { authenticated, role } = useRole();
  const [, params] = useRoute("/marketplace/:id");
  const [, setLocation] = useLocation();
  const oppId = params?.id;
  const queryClient = useQueryClient();
  const createApplication = useCreateApplication();

  const { data: opp, isLoading } = useGetOpportunity(oppId, {
    query: { enabled: !!oppId, queryKey: getGetOpportunityQueryKey(oppId) }
  });

  const [requestedAmount, setRequestedAmount] = useState("");
  const [purpose, setPurpose] = useState("");
  const [error, setError] = useState<string | null>(null);

  const canApply = authenticated && role === "sme";

  const handleApply = () => {
    if (!oppId) return;
    const amount = Number(requestedAmount);
    if (!amount || amount <= 0) {
      setError(lang === "ar" ? "أدخل مبلغ التمويل المطلوب" : "Enter the requested funding amount");
      return;
    }
    setError(null);
    createApplication.mutate({
      data: {
        opportunityId: oppId,
        requestedAmount: amount,
        purpose: purpose || undefined,
        status: "submitted",
      }
    }, {
      onSuccess: (app) => {
        queryClient.invalidateQueries({ queryKey: getListApplicationsQueryKey() });
        setLocation(`/applications/${app.id}`);
      },
      onError: (err) => setError(err.message),
    });
  };

  if (isLoading) return (
    <div className="space-y-6"><Skeleton className="h-8 w-64" /><Skeleton className="h-64 w-full" /></div>
  );
  if (!opp) return (
    <div className="text-center py-20 text-muted-foreground">
      {lang === "ar" ? "الفرصة غير موجودة" : "Opportunity not found"}
    </div>
  );

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href="/marketplace">
          <button className="p-1.5 rounded-md hover:bg-muted transition-colors">
            <ArrowLeft className="w-4 h-4 text-muted-foreground" />
          </button>
        </Link>
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight">{opp.title}</h1>
          <p className="text-sm text-muted-foreground">
            {opp.provider}
            {opp.providerType && (
              <span className="ms-2 text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                {t(PROVIDER_TYPE_KEYS[opp.providerType])}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">{lang === "ar" ? "المبلغ" : "Amount"}</p>
          <p className="text-xl font-bold tabular-nums">{opp.currency} {opp.amountLabel}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">{lang === "ar" ? "الحد الأدنى للإيرادات" : "Min Revenue"}</p>
          <p className="text-xl font-bold tabular-nums">{opp.minRevenue}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">{lang === "ar" ? "النوع" : "Type"}</p>
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${TYPE_COLORS[opp.type.toLowerCase()] ?? ""}`}>
            {opp.type}
          </span>
        </Card>
        {opp.interestRate != null && opp.interestRate > 0 && (
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{t("pg_interest_rate")}</p>
            <p className="text-xl font-bold tabular-nums">{opp.interestRate}%</p>
          </Card>
        )}
      </div>

      {opp.programDetailsDocumentUrl && (
        <a href={`${API_BASE}${opp.programDetailsDocumentUrl}`} target="_blank" rel="noreferrer"
          className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30 hover:border-primary/40 transition-colors">
          <Download className="w-4 h-4 text-primary flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">{t("pg_program_details_doc")}</p>
            <p className="text-xs text-muted-foreground">{lang === "ar" ? "تنزيل مستند تفاصيل البرنامج (PDF)" : "Download the program details document (PDF)"}</p>
          </div>
        </a>
      )}

      <Card>
        <CardHeader><CardTitle className="text-sm">{lang === "ar" ? "معايير الأهلية" : "Eligibility Criteria"}</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground leading-relaxed">{opp.eligibility}</p>
          {opp.industries.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {opp.industries.map((industry) => (
                <span key={industry} className="flex items-center gap-1.5 text-xs px-2 py-1 rounded-full bg-muted/50">
                  <CheckCircle2 className="w-3 h-3 text-primary" />
                  {industry}
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {canApply && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{lang === "ar" ? "تقديم طلب تمويل" : "Apply for Funding"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">
                  {lang === "ar" ? `المبلغ المطلوب (${opp.currency})` : `Requested amount (${opp.currency})`}
                </label>
                <input
                  type="number"
                  min="1"
                  value={requestedAmount}
                  onChange={(e) => setRequestedAmount(e.target.value)}
                  className="w-full h-9 rounded-md border border-border bg-background px-3 text-sm"
                  placeholder="50000"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">
                  {lang === "ar" ? "الغرض من التمويل" : "Purpose of funding"}
                </label>
                <input
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full h-9 rounded-md border border-border bg-background px-3 text-sm"
                  placeholder={lang === "ar" ? "توسعة خط الإنتاج" : "Expand production line"}
                />
              </div>
            </div>
            {error && <p className="text-xs text-red-400">{error}</p>}
            <div className="flex gap-3">
              <Button onClick={handleApply} disabled={createApplication.isPending} size="lg">
                {createApplication.isPending
                  ? (lang === "ar" ? "جارٍ الإرسال…" : "Submitting…")
                  : (lang === "ar" ? "تقديم الطلب" : "Apply Now")}
              </Button>
              <Link href="/marketplace">
                <Button variant="outline" size="lg">{lang === "ar" ? "عودة إلى السوق" : "Back to Marketplace"}</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
