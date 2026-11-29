import { useState } from "react";
import { useListOpportunities, getListOpportunitiesQueryKey } from "@/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Store, Calendar, TrendingUp, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { useI18n, statusLabel } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n";
import type { ProviderType } from "@/api";
import { PageHeader } from "@/components/pipeline";

const PROVIDER_TYPE_KEYS: Record<ProviderType, TranslationKey> = {
  government: "provider_type_government",
  funding_institution: "provider_type_funding_institution",
  bank: "provider_type_bank",
};

const TYPE_COLORS: Record<string, string> = {
  loan: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  grant: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  programme: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  government: "bg-amber-500/15 text-amber-400 border-amber-500/30",
};

const STATUS_COLORS: Record<string, string> = {
  active: "bg-emerald-500/15 text-emerald-400",
  "closing soon": "bg-amber-500/15 text-amber-400",
  closed: "bg-muted text-muted-foreground",
};

const TYPE_KEYS = {
  loan: "pg_type_loan",
  grant: "pg_type_grant",
  programme: "pg_type_programme",
  government: "pg_type_government",
} as const;

type FilterType = "all" | "loan" | "grant" | "programme";

export default function Marketplace() {
  const { t } = useI18n();
  const [filter, setFilter] = useState<FilterType>("all");
  const typeParam = filter === "all" ? undefined : filter;
  const { data: opportunities, isLoading } = useListOpportunities(
    { type: typeParam },
    { query: { queryKey: getListOpportunitiesQueryKey({ type: typeParam }) } }
  );

  const filters: { label: string; value: FilterType }[] = [
    { label: t("pg_filter_all"), value: "all" },
    { label: t("pg_mkt_filter_loans"), value: "loan" },
    { label: t("pg_mkt_filter_grants"), value: "grant" },
    { label: t("pg_mkt_filter_programmes"), value: "programme" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={t("pg_mkt_title")} sub={t("pg_mkt_subtitle")} />

      <div className="flex items-center gap-2 flex-wrap">
        {filters.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
              filter === f.value
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:text-foreground hover:border-muted-foreground/50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-52 rounded-xl" />)}
        </div>
      ) : !opportunities || opportunities.length === 0 ? (
        <Card className="flex items-center justify-center py-20">
          <div className="text-center text-muted-foreground">
            <Store className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>{t("pg_mkt_empty")}</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {opportunities.map(opp => (
            <Link key={opp.id} href={`/marketplace/${opp.id}`}>
              <Card className="h-full cursor-pointer hover:border-primary/30 transition-all hover:bg-card/80 group">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-sm leading-tight group-hover:text-primary transition-colors line-clamp-2">{opp.title}</CardTitle>
                      <CardDescription className="mt-1 text-xs">{opp.provider}</CardDescription>
                      {opp.providerType && (
                        <span className="mt-1 inline-block text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                          {t(PROVIDER_TYPE_KEYS[opp.providerType])}
                        </span>
                      )}
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border flex-shrink-0 ${TYPE_COLORS[opp.type.toLowerCase()] ?? ""}`}>
                      {opp.type.toLowerCase() in TYPE_KEYS ? t(TYPE_KEYS[opp.type.toLowerCase() as keyof typeof TYPE_KEYS]) : opp.type}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1.5">
                      <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="font-semibold tabular-nums">{opp.currency} {opp.amountLabel}</span>
                    </div>
                    {opp.applicantCount > 0 && (
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>{opp.applicantCount}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{opp.description}</p>
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1">
                      <span className={`text-xs px-1.5 py-0.5 rounded ${STATUS_COLORS[opp.status.toLowerCase()] ?? "bg-muted text-muted-foreground"}`}>
                        {statusLabel(t, opp.status.toLowerCase())}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
