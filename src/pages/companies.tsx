import { useState } from "react";
import { useListCompanies, getListCompaniesQueryKey } from "@/api";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Search, Plus, Building2, ChevronRight } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/pipeline";

function ScoreBadge({ score }: { score: number | null | undefined }) {
  if (score == null) return <span className="text-muted-foreground text-xs">—</span>;
  const color = score >= 70 ? "text-emerald-400" : score >= 40 ? "text-amber-400" : "text-red-400";
  return <span className={`font-mono font-semibold tabular-nums ${color}`}>{score.toFixed(1)}</span>;
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    verified: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    active: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    pending: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    suspended: "bg-red-500/15 text-red-400 border-red-500/30",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${variants[status] ?? variants.active}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export default function Companies() {
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const { data: companies, isLoading } = useListCompanies({ query: { queryKey: getListCompaniesQueryKey() } });

  const filtered = companies?.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.industry.toLowerCase().includes(search.toLowerCase()) ||
    c.country.toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("org_companies_title")}
        sub={t("org_companies_subtitle")}
        actions={
          <Link href="/companies/new">
            <Button size="sm" className="gap-2">
              <Plus className="w-4 h-4" />
              Add Company
            </Button>
          </Link>
        }
      />

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search companies..."
            className="pl-9"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {companies && (
          <span className="text-sm text-muted-foreground">{filtered.length} results</span>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border hover:bg-transparent">
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground pl-6">Company</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">Industry</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">Country</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground text-right">Financial ID</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground text-right">ESG</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground text-right">Funding Ready</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">Status</TableHead>
                  <TableHead className="w-8"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                      <Building2 className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      <p>No companies found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map(company => (
                    <TableRow
                      key={company.id}
                      className="cursor-pointer hover:bg-muted/30 transition-colors border-b border-border/50"
                    >
                      <TableCell className="pl-6">
                        <Link href={`/companies/${company.id}`} className="block">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                              <span className="text-xs font-bold text-primary">{company.name.charAt(0)}</span>
                            </div>
                            <div>
                              <p className="font-medium text-sm text-foreground">{company.name}</p>
                              {company.registrationNumber && (
                                <p className="text-xs text-muted-foreground font-mono">{company.registrationNumber}</p>
                              )}
                            </div>
                          </div>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/companies/${company.id}`} className="block">
                          <div>
                            <p className="text-sm">{company.industry}</p>
                            {company.sector && <p className="text-xs text-muted-foreground">{company.sector}</p>}
                          </div>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/companies/${company.id}`} className="block text-sm">{company.country}</Link>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/companies/${company.id}`} className="block">
                          <ScoreBadge score={company.financialIdentityScore as number | null} />
                        </Link>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/companies/${company.id}`} className="block">
                          <ScoreBadge score={company.esgScore as number | null} />
                        </Link>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/companies/${company.id}`} className="block">
                          <ScoreBadge score={company.fundingReadinessScore as number | null} />
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/companies/${company.id}`} className="block">
                          <StatusBadge status={company.status} />
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/companies/${company.id}`}>
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
