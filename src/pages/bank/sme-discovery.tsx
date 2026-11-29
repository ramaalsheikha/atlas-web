import { useState } from "react";
import { Link } from "wouter";
import {
  useSmeDiscovery, getSmeDiscoveryQueryKey,
  useListCompanies, getListCompaniesQueryKey,
  type SmeDiscoveryItem,
} from "@/api";
import { useRole } from "@/context/role-context";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, ArrowRight, Star, AlertTriangle, ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/pipeline";

const INDUSTRY_COLORS: Record<string, string> = {
  Technology: "bg-blue-500/15 text-blue-400",
  Manufacturing: "bg-orange-500/15 text-orange-400",
  "Financial Services": "bg-purple-500/15 text-purple-400",
  Retail: "bg-pink-500/15 text-pink-400",
  Healthcare: "bg-teal-500/15 text-teal-400",
  Energy: "bg-yellow-500/15 text-yellow-400",
  Agriculture: "bg-green-500/15 text-green-400",
};

const PAGE_SIZE = 20;

function ScorePill({ value, label, color }: { value: number | null | undefined; label: string; color: string }) {
  const v = value ?? 0;
  return (
    <div className="text-center">
      <div className={`text-base font-bold tabular-nums ${color}`}>{v.toFixed(0)}</div>
      <div className="text-[10px] text-muted-foreground leading-tight">{label}</div>
    </div>
  );
}

function MatchBadge({ score }: { score: number }) {
  const color = score >= 80 ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
    : score >= 60 ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
    : "text-red-400 bg-red-500/10 border-red-500/30";
  return (
    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-semibold ${color}`}>
      <Star className="w-3 h-3" />
      {Math.round(score)}% match
    </div>
  );
}

export default function SmeDiscovery() {
  const { t } = useI18n();
  const { role } = useRole();
  const isBank = role === "bank";
  const [search, setSearch] = useState("");
  const [minScore, setMinScore] = useState(0);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const params = { search: search || null, minScore: minScore > 0 ? minScore : null, page, pageSize: PAGE_SIZE };
  const { data: discovery, isLoading: discoveryLoading, isError } = useSmeDiscovery(params, {
    query: { queryKey: getSmeDiscoveryQueryKey(params) }
  });
  const { data: companies, isLoading: companiesLoading } = useListCompanies({
    query: { queryKey: getListCompaniesQueryKey(), enabled: !isBank }
  });

  const isLoading = isBank ? discoveryLoading : companiesLoading;

  const items: SmeDiscoveryItem[] = isBank
    ? discovery?.items ?? []
    : (companies ?? [])
        .filter(c =>
          (c.name.toLowerCase().includes(search.toLowerCase()) ||
           c.industry.toLowerCase().includes(search.toLowerCase())) &&
          (c.financialIdentityScore ?? 0) >= minScore)
        .map(c => ({
          id: c.id,
          name: c.name,
          industry: c.industry,
          governorate: c.governorate ?? c.country,
          status: c.status,
          employeeCount: c.employeeCount,
          annualRevenue: c.annualRevenue,
          financialIdentityScore: c.financialIdentityScore ?? 0,
          esgScore: c.esgScore ?? 0,
          fundingReadinessScore: c.fundingReadinessScore ?? 0,
          matchScore: Math.round(
            (c.financialIdentityScore ?? 0) * 0.4 + (c.esgScore ?? 0) * 0.35 + (c.fundingReadinessScore ?? 0) * 0.25),
        }))
        .sort((a, b) => b.matchScore - a.matchScore);

  const total = isBank ? discovery?.total ?? 0 : items.length;
  const totalPages = isBank ? Math.max(1, Math.ceil(total / PAGE_SIZE)) : 1;

  return (
    <div className="space-y-6">
      <PageHeader title={t("org_sme_discovery_title")} sub={t("org_sme_discovery_subtitle")} />

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by company name or industry..."
            className="pl-9"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowFilters(o => !o)} className="gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filter
        </Button>
        <span className="text-sm text-muted-foreground">{total} companies</span>
      </div>

      {showFilters && (
        <Card className="p-4">
          <div className="flex items-center gap-6">
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">Min. Financial Rating: <span className="font-semibold text-foreground">{minScore}</span></label>
              <input type="range" min="0" max="100" value={minScore}
                onChange={e => { setMinScore(parseInt(e.target.value)); setPage(1); }}
                className="w-48 h-1.5 bg-muted rounded-full appearance-none cursor-pointer accent-primary" />
            </div>
          </div>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      ) : isError && isBank ? (
        <Card className="flex items-center justify-center py-16">
          <div className="text-center text-muted-foreground">
            <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Could not load company discovery. Please try again.</p>
          </div>
        </Card>
      ) : items.length === 0 ? (
        <Card className="flex items-center justify-center py-16">
          <div className="text-center text-muted-foreground">
            <Search className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No companies match the current filters</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((company, idx) => (
            <Card key={company.id} className={`hover:border-primary/30 transition-all ${idx === 0 && page === 1 ? "border-emerald-500/20" : ""}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-7 h-7 rounded-full bg-muted border border-border flex items-center justify-center text-xs font-bold text-muted-foreground">
                    {(page - 1) * PAGE_SIZE + idx + 1}
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">{company.name.charAt(0)}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm">{company.name}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${INDUSTRY_COLORS[company.industry] ?? "bg-muted text-muted-foreground"}`}>
                        {company.industry}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        company.status === "verified" ? "bg-emerald-500/10 text-emerald-400" :
                        company.status === "pending" ? "bg-amber-500/10 text-amber-400" :
                        "bg-muted text-muted-foreground"
                      }`}>{company.status}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {company.governorate}{company.employeeCount ? ` · ${company.employeeCount} employees` : ""}{company.annualRevenue ? ` · JOD ${(company.annualRevenue / 1000).toFixed(0)}K revenue` : ""}
                    </p>
                  </div>

                  <div className="hidden md:flex items-center gap-6 px-4 border-x border-border/50">
                    <ScorePill value={company.financialIdentityScore} label="Financial" color={`${company.financialIdentityScore >= 70 ? "text-emerald-400" : company.financialIdentityScore >= 40 ? "text-amber-400" : "text-red-400"}`} />
                    <ScorePill value={company.esgScore} label="ESG" color="text-teal-400" />
                    <div className="text-center">
                      <div className={`text-sm font-bold ${company.fundingReadinessScore >= 70 ? "text-emerald-400" : company.fundingReadinessScore >= 40 ? "text-amber-400" : "text-red-400"}`}>
                        {company.fundingReadinessScore.toFixed(0)}
                      </div>
                      <div className="text-[10px] text-muted-foreground">Readiness</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <MatchBadge score={company.matchScore} />
                    <Link href={`/companies/${company.id}`}>
                      <Button size="sm" variant="outline" className="gap-1 text-xs h-7">
                        Profile <ArrowRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {isBank && totalPages > 1 && (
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
