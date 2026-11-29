import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGovPrograms, getGovProgramsQueryKey } from "@/api";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Briefcase, Plus, ChevronLeft, ChevronRight, AlertTriangle, Pencil } from "lucide-react";
import { PageHeader } from "@/components/pipeline";

const PAGE_SIZE = 20;

const STATUS_STYLES: Record<string, string> = {
  published: "border-emerald-500/30 text-emerald-400 bg-emerald-500/5",
  scheduled: "border-blue-500/30 text-blue-400 bg-blue-500/5",
  draft: "border-border text-muted-foreground bg-muted/30",
  closed: "border-red-500/30 text-red-400 bg-red-500/5",
};

export default function GovPrograms() {
  const { t } = useI18n();
  const [location] = useLocation();
  const basePath = location.startsWith("/bank") ? "/bank/programs" : "/gov/programs";
  const [page, setPage] = useState(1);
  const params = { page, pageSize: PAGE_SIZE };
  const { data, isLoading, isError } = useGovPrograms(params, {
    query: { queryKey: getGovProgramsQueryKey(params) }
  });

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("org_gov_programs_title")}
        sub={`${data?.total ?? 0} programmes · drafts, scheduled, published, and closed`}
        actions={
          <Link href={`${basePath}/new`}>
            <Button size="sm" className="gap-1.5"><Plus className="w-3.5 h-3.5" />New Programme</Button>
          </Link>
        }
      />

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20" />)}
        </div>
      ) : isError ? (
        <Card className="flex items-center justify-center py-16">
          <div className="text-center text-muted-foreground">
            <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Could not load programmes. Please try again.</p>
          </div>
        </Card>
      ) : (data?.items.length ?? 0) === 0 ? (
        <Card className="flex flex-col items-center py-16 text-muted-foreground gap-3">
          <Briefcase className="w-8 h-8 opacity-30" />
          <p className="text-sm">No programmes yet</p>
          <Link href={`${basePath}/new`}>
            <Button size="sm" variant="outline" className="text-xs">Create your first programme</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-2">
          {data!.items.map(prog => (
            <Card key={prog.id} className="hover:border-primary/30 transition-all">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                  <Briefcase className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm truncate">{prog.name || "Untitled programme"}</p>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${STATUS_STYLES[prog.status] ?? STATUS_STYLES.draft}`}>
                      {prog.status}
                    </span>
                    {prog.fundingType && <span className="text-[10px] px-1.5 py-0.5 rounded border border-border text-muted-foreground">{prog.fundingType}</span>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {prog.organization || "—"}
                    {prog.maxBudget > 0 && ` · Budget JOD ${prog.maxBudget.toLocaleString()}`}
                    {prog.maxFunding > 0 && ` · Up to JOD ${prog.maxFunding.toLocaleString()} per company`}
                    {prog.closeDate && ` · Closes ${new Date(prog.closeDate).toLocaleDateString("en-JO")}`}
                  </p>
                </div>
                <Link href={`${basePath}/new?id=${prog.id}`}>
                  <Button size="sm" variant="outline" className="h-8 gap-1 text-xs">
                    <Pencil className="w-3 h-3" /> {prog.status === "closed" ? "View" : "Edit"}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && (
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
