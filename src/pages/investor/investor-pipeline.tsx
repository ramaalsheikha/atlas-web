import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useInvestorPipeline, getInvestorPipelineQueryKey,
  useAddPipelineEntry, useUpdatePipelineEntry, useDeletePipelineEntry,
  useListCompanies, getListCompaniesQueryKey,
  getInvestorDashboardQueryKey,
  type PipelineEntry, type PipelineStage,
} from "@/api";
import { useI18n } from "@/lib/i18n";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import { Eye, Brain, ChevronLeft, ChevronRight, Plus, Trash2, AlertTriangle, Layers } from "lucide-react";

const STAGES: { id: PipelineStage; label: string; color: string; bg: string }[] = [
  { id: "discovered", label: "Discovered", color: "text-gray-400", bg: "bg-gray-500/10 border-gray-500/20" },
  { id: "shortlisted", label: "Shortlisted", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  { id: "due_diligence", label: "Due Diligence", color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
  { id: "committee", label: "Committee", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  { id: "negotiation", label: "Negotiation", color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
  { id: "invested", label: "Invested", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
];

function EntryCard({ entry, stage, onMove, onDelete, moving }: {
  entry: PipelineEntry;
  stage: typeof STAGES[0];
  onMove: (entry: PipelineEntry, direction: -1 | 1) => void;
  onDelete: (entry: PipelineEntry) => void;
  moving: boolean;
}) {
  const stageIdx = STAGES.findIndex(s => s.id === stage.id);
  return (
    <div className={`rounded-xl border p-3 ${stage.bg} transition-all group`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-background/60 text-foreground text-[10px] font-bold flex items-center justify-center flex-shrink-0">
            {entry.companyName.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">{entry.companyName}</p>
            <p className="text-[10px] text-muted-foreground truncate">{entry.industry}</p>
          </div>
        </div>
        <button
          className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 text-muted-foreground hover:text-red-400"
          aria-label="Remove from pipeline"
          onClick={() => onDelete(entry)}>
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
        <span className={`font-semibold ${stage.color}`}>{entry.financialIdentityScore.toFixed(0)} FI</span>
        <span>·</span>
        <span>{entry.esgScore.toFixed(0)} ESG</span>
        <span>·</span>
        <span className="truncate">{entry.governorate}</span>
      </div>
      {entry.notes && <p className="text-[10px] text-muted-foreground mt-1.5 line-clamp-2">{entry.notes}</p>}
      <div className="flex items-center gap-1 mt-2">
        <Button size="sm" variant="ghost" className="h-6 w-6 p-0" disabled={moving || stageIdx <= 0}
          aria-label="Move to previous stage"
          onClick={() => onMove(entry, -1)}>
          <ChevronLeft className="w-3 h-3" />
        </Button>
        <Button size="sm" variant="ghost" className="h-6 w-6 p-0" disabled={moving || stageIdx >= STAGES.length - 1}
          aria-label="Move to next stage"
          onClick={() => onMove(entry, 1)}>
          <ChevronRight className="w-3 h-3" />
        </Button>
        <div className="ms-auto flex gap-0.5">
          <Link href={`/investor/copilot?company=${entry.companyId}`}>
            <Button size="sm" variant="ghost" className="h-6 px-1.5 text-[10px] gap-0.5">
              <Brain className="w-3 h-3" />AI
            </Button>
          </Link>
          <Link href={`/companies/${entry.companyId}`}>
            <Button size="sm" variant="ghost" className="h-6 px-1.5 text-[10px] gap-0.5">
              <Eye className="w-3 h-3" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function InvestorPipeline() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const { data: pipeline, isLoading, isError } = useInvestorPipeline({
    query: { queryKey: getInvestorPipelineQueryKey() }
  });
  const addEntry = useAddPipelineEntry();
  const updateEntry = useUpdatePipelineEntry();
  const deleteEntry = useDeletePipelineEntry();

  const [addOpen, setAddOpen] = useState(false);
  const [addError, setAddError] = useState("");
  const { data: companies } = useListCompanies({
    query: { queryKey: getListCompaniesQueryKey(), enabled: addOpen }
  });

  const byStage = new Map(pipeline?.map(g => [g.stage, g.entries]) ?? []);
  const allEntries = pipeline?.flatMap(g => g.entries) ?? [];
  const totalValue = allEntries.reduce((s, e) => s + (e.annualRevenue ?? 0) * 0.3, 0);
  const inPipeline = new Set(allEntries.map(e => e.companyId));
  const addable = (companies ?? []).filter(c => !inPipeline.has(c.id));

  function refresh() {
    queryClient.invalidateQueries({ queryKey: getInvestorPipelineQueryKey() });
    queryClient.invalidateQueries({ queryKey: getInvestorDashboardQueryKey() });
  }

  function handleMove(entry: PipelineEntry, direction: -1 | 1) {
    const idx = STAGES.findIndex(s => s.id === entry.stage);
    const target = STAGES[idx + direction];
    if (!target) return;
    updateEntry.mutate({ id: entry.id, data: { stage: target.id } }, { onSuccess: refresh });
  }

  function handleDelete(entry: PipelineEntry) {
    deleteEntry.mutate({ id: entry.id }, { onSuccess: refresh });
  }

  function handleAdd(companyId: number) {
    setAddError("");
    addEntry.mutate({ data: { companyId } }, {
      onSuccess: () => { refresh(); setAddOpen(false); },
      onError: err => setAddError(err instanceof Error ? err.message : "Could not add the company."),
    });
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-96" />
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-16" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (isError) {
    return (
      <Card className="flex items-center justify-center py-16">
        <div className="text-center text-muted-foreground">
          <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Could not load the pipeline. Please try again.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("org_investor_pipeline_title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {allEntries.length} companies · JOD {(totalValue / 1000).toFixed(0)}K estimated pipeline value
          </p>
        </div>
        <Button size="sm" className="gap-1.5" onClick={() => setAddOpen(true)}>
          <Plus className="w-3.5 h-3.5" />Add Company
        </Button>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
        {STAGES.map(s => (
          <div key={s.id} className={`rounded-lg border p-2.5 text-center ${s.bg}`}>
            <p className={`text-xl font-bold tabular-nums ${s.color}`}>{byStage.get(s.id)?.length ?? 0}</p>
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {allEntries.length === 0 ? (
        <Card className="flex flex-col items-center py-16 text-muted-foreground gap-3">
          <Layers className="w-8 h-8 opacity-30" />
          <p className="text-sm">Your pipeline is empty</p>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => setAddOpen(true)}>Add your first company</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 overflow-x-auto pb-2">
          {STAGES.map(stage => (
            <div key={stage.id} className="min-w-[160px]">
              <div className="flex items-center justify-between mb-2">
                <p className={`text-xs font-semibold ${stage.color}`}>{stage.label}</p>
                <span className="text-[10px] text-muted-foreground bg-muted rounded-full px-1.5 py-0.5">{byStage.get(stage.id)?.length ?? 0}</span>
              </div>
              <div className="space-y-2">
                {(byStage.get(stage.id) ?? []).map(entry => (
                  <EntryCard key={entry.id} entry={entry} stage={stage}
                    onMove={handleMove} onDelete={handleDelete}
                    moving={updateEntry.isPending || deleteEntry.isPending} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={addOpen} onOpenChange={o => { setAddOpen(o); if (!o) setAddError(""); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add company to pipeline</DialogTitle>
            <DialogDescription>New entries start in the Discovered stage.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-80 overflow-y-auto pt-1">
            {!companies ? (
              [...Array(4)].map((_, i) => <Skeleton key={i} className="h-12" />)
            ) : addable.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">All available companies are already in your pipeline.</p>
            ) : addable.map(c => (
              <button key={c.id} onClick={() => handleAdd(c.id)} disabled={addEntry.isPending}
                className="w-full flex items-center gap-3 p-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-primary/5 transition-colors text-left disabled:opacity-60">
                <div className="w-7 h-7 rounded bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {c.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{c.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{c.industry} · FI {(c.financialIdentityScore ?? 0).toFixed(0)} · ESG {(c.esgScore ?? 0).toFixed(0)}</p>
                </div>
                <Plus className="w-4 h-4 text-primary flex-shrink-0" />
              </button>
            ))}
            {addError && (
              <p className="text-xs text-red-500 bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2">{addError}</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
