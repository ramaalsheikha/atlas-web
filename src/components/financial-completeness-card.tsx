import { useQueryClient } from "@tanstack/react-query";
import {
  useFinancialDataStatus, useGenerateFromDocuments, useAppConfig,
  getFinancialDataStatusQueryKey, getGetFinancialIdentityQueryKey,
  getGetFinancialIdentityHistoryQueryKey, getGetCompanySummaryQueryKey,
  type FinancialDataSlot, type FinancialDataStatus,
} from "@/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { AlertTriangle, CheckCircle, FileSearch, Pencil, Sparkles } from "lucide-react";
import { useI18n, type TranslationKey } from "@/lib/i18n";

const SLOTS: { key: keyof Omit<FinancialDataStatus, "complete" | "periodMismatch">; labelKey: TranslationKey; required: boolean }[] = [
  { key: "revenue", labelKey: "fd_slot_revenue", required: true },
  { key: "netProfit", labelKey: "fd_slot_net_profit", required: true },
  { key: "totalAssets", labelKey: "fd_slot_total_assets", required: true },
  { key: "totalLiabilities", labelKey: "fd_slot_total_liabilities", required: true },
  { key: "cashFlow", labelKey: "fd_slot_cash_flow", required: true },
  { key: "currentAssets", labelKey: "fd_slot_current_assets", required: false },
  { key: "currentLiabilities", labelKey: "fd_slot_current_liabilities", required: false },
];

const SOURCE_KEYS: Record<string, TranslationKey> = {
  income_statement: "pg_doc_ext_type_income_statement",
  balance_sheet: "pg_doc_ext_type_balance_sheet",
  cash_flow_statement: "pg_doc_ext_type_cash_flow_statement",
  bank_statement: "pg_doc_ext_type_bank_statement",
};

interface Props {
  companyId: number;
  onEditBeforeGenerate: (status: FinancialDataStatus) => void;
}

function SlotChip({ slot, label, estimatedLabel, missingLabel }: {
  slot: FinancialDataSlot; label: string; estimatedLabel: string; missingLabel: string;
}) {
  const filled = slot.value != null;
  return (
    <div className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
      filled
        ? slot.estimated
          ? "border-amber-500/40 bg-amber-500/5"
          : "border-emerald-500/40 bg-emerald-500/5"
        : "border-border bg-muted/20"
    }`}>
      <div className="min-w-0">
        <p className="text-xs font-medium truncate">{label}</p>
        <p className="text-[11px] text-muted-foreground truncate">
          {filled
            ? `${slot.value!.toLocaleString()}${slot.period ? ` · ${slot.period}` : ""}${slot.estimated ? ` · ${estimatedLabel}` : ""}`
            : missingLabel}
        </p>
      </div>
      {filled ? (
        <CheckCircle className={`w-4 h-4 flex-shrink-0 ${slot.estimated ? "text-amber-400" : "text-emerald-400"}`} />
      ) : (
        <span className="w-4 h-4 rounded-full border border-dashed border-muted-foreground/40 flex-shrink-0" />
      )}
    </div>
  );
}

export default function FinancialCompletenessCard({ companyId, onEditBeforeGenerate }: Props) {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: config } = useAppConfig();
  const { data: status } = useFinancialDataStatus(companyId);
  const generate = useGenerateFromDocuments();

  if (!config?.aiEnabled || !status) return null;

  const anyData = SLOTS.some(slot => status[slot.key].value != null);
  if (!anyData) return null;

  const sources = [...new Set(SLOTS
    .map(slot => status[slot.key].source)
    .filter((source): source is string => !!source))];

  const handleGenerate = () => {
    generate.mutate({ companyId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetFinancialIdentityQueryKey(companyId) });
        queryClient.invalidateQueries({ queryKey: getGetFinancialIdentityHistoryQueryKey(companyId) });
        queryClient.invalidateQueries({ queryKey: getGetCompanySummaryQueryKey(companyId) });
        queryClient.invalidateQueries({ queryKey: getFinancialDataStatusQueryKey(companyId) });
        toast({ title: t("fd_generated_title"), description: t("fd_generated_desc") });
      },
      onError: error => toast({ title: t("fd_generate_failed"), description: error.message }),
    });
  };

  return (
    <Card className="mb-4">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <FileSearch className="w-4 h-4 text-amber-500" />
          <p className="text-sm font-semibold">{t("fd_card_title")}</p>
        </div>
        <p className="text-xs text-muted-foreground">
          {t("fd_card_subtitle")}
          {sources.length > 0 && (
            <> {t("fd_card_sources")}: {sources.map(source =>
              source in SOURCE_KEYS ? t(SOURCE_KEYS[source]) : source).join("، ")}</>
          )}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {SLOTS.filter(slot => slot.required).map(slot => (
            <SlotChip
              key={slot.key}
              slot={status[slot.key]}
              label={t(slot.labelKey)}
              estimatedLabel={t("fd_estimated")}
              missingLabel={t("fd_missing")}
            />
          ))}
        </div>

        {status.periodMismatch.length > 0 && (
          <p className="text-xs text-amber-400 flex items-center gap-1.5">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
            {t("fd_period_mismatch")}: {status.periodMismatch.join(" · ")}
          </p>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          <Button
            size="sm"
            className="gap-1.5"
            disabled={!status.complete || generate.isPending}
            onClick={handleGenerate}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {generate.isPending ? t("fd_generating") : t("fd_generate")}
          </Button>
          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => onEditBeforeGenerate(status)}>
            <Pencil className="w-3.5 h-3.5" />
            {t("fd_edit_first")}
          </Button>
          {!status.complete && (
            <span className="text-xs text-muted-foreground self-center">{t("fd_incomplete_hint")}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
