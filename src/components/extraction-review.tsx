import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetExtraction, useStartExtraction, useConfirmExtraction,
  getExtractionQueryKey, getListDocumentsQueryKey,
  type Extraction, type ExtractionFieldValue,
} from "@/api";
import { ApiError } from "@/lib/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { AlertTriangle, CheckCircle, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { StageTrack } from "@/components/pipeline";

const NUMERIC_FIELDS = new Set([
  "amount", "consumption_kwh", "consumption_m3", "capital",
  "revenue", "cost_of_goods_sold", "gross_profit", "operating_expenses", "net_income",
  "opening_balance", "closing_balance", "total_credits", "total_debits",
  "total_assets", "current_assets", "total_liabilities", "current_liabilities", "equity",
  "operating_cash_flow", "investing_cash_flow", "financing_cash_flow", "net_cash_flow",
]);

const DOC_TYPE_KEYS: Record<string, string> = {
  electricity_bill: "pg_doc_ext_type_electricity_bill",
  water_bill: "pg_doc_ext_type_water_bill",
  commercial_registration: "pg_doc_ext_type_commercial_registration",
  bank_statement: "pg_doc_ext_type_bank_statement",
  income_statement: "pg_doc_ext_type_income_statement",
  balance_sheet: "pg_doc_ext_type_balance_sheet",
  cash_flow_statement: "pg_doc_ext_type_cash_flow_statement",
  tax_clearance: "pg_doc_ext_type_tax_clearance",
};

const SCORING_DOC_TYPES = new Set(["income_statement", "balance_sheet", "cash_flow_statement", "bank_statement"]);

interface Props {
  documentId: number | null;
  open: boolean;
  onClose: () => void;
}

function fieldLabel(key: string) {
  return key.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

export default function ExtractionReview({ documentId, open, onClose }: Props) {
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [values, setValues] = useState<Record<string, string>>({});
  const [initializedFor, setInitializedFor] = useState<number | null>(null);
  const [confirmError, setConfirmError] = useState("");
  const [chosenType, setChosenType] = useState("auto");

  const start = useStartExtraction();
  const confirm = useConfirmExtraction();

  const { data: extraction, error, isLoading } = useGetExtraction(documentId ?? 0, {
    query: {
      enabled: open && !!documentId,
      retry: false,
      refetchInterval: query =>
        (query.state.data as Extraction | undefined)?.status === "processing" ? 3000 : false,
    },
  });

  const notFound = error instanceof ApiError && error.status === 404;

  const handleStart = () => {
    if (!documentId) return;
    start.mutate(
      { id: documentId, data: chosenType === "auto" ? {} : { docType: chosenType } },
      {
        onSuccess: () =>
          queryClient.invalidateQueries({ queryKey: getExtractionQueryKey(documentId) }),
      },
    );
  };

  useEffect(() => {
    if (!open) {
      setInitializedFor(null);
      setConfirmError("");
      setChosenType("auto");
      start.reset();
      confirm.reset();
    }
  }, [open]);

  useEffect(() => {
    if (extraction && extraction.status !== "processing" && initializedFor !== extraction.id) {
      const source = extraction.confirmedFields ?? extraction.fields ?? {};
      const next: Record<string, string> = {};
      for (const [key, value] of Object.entries(source)) {
        next[key] = value == null ? "" : Array.isArray(value) ? value.join(", ") : String(value);
      }
      setValues(next);
      setInitializedFor(extraction.id);
    }
  }, [extraction, initializedFor]);

  const flags = extraction?.fieldFlags ?? {};
  const processing = start.isPending || extraction?.status === "processing" || (notFound && start.isSuccess);
  const showTypePicker = notFound && !start.isPending && !start.isSuccess;
  const failed = extraction?.status === "failed";

  const handleRetry = () => {
    start.reset();
    handleStart();
  };

  const handleConfirm = () => {
    if (!documentId || !extraction) return;
    setConfirmError("");
    const fields: Record<string, ExtractionFieldValue> = {};
    for (const [key, raw] of Object.entries(values)) {
      const trimmed = raw.trim();
      if (!trimmed) {
        fields[key] = null;
      } else if (NUMERIC_FIELDS.has(key)) {
        const parsed = Number(trimmed.replace(/,/g, ""));
        if (Number.isNaN(parsed)) {
          setConfirmError(t("pg_doc_ext_err_number").replace("{field}", fieldLabel(key)));
          return;
        }
        fields[key] = parsed;
      } else if (Array.isArray((extraction.fields ?? {})[key])) {
        fields[key] = trimmed.split(",").map(part => part.trim()).filter(Boolean);
      } else {
        fields[key] = trimmed;
      }
    }
    confirm.mutate({ id: documentId, fields }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getExtractionQueryKey(documentId) });
        queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
        queryClient.invalidateQueries({ queryKey: ["companies"] });
        if (extraction.docType && SCORING_DOC_TYPES.has(extraction.docType)) {
          toast({ title: t("pg_doc_ext_toast_scoring_title"), description: t("pg_doc_ext_toast_scoring_desc") });
        }
        onClose();
      },
      onError: err =>
        setConfirmError(err instanceof ApiError ? err.message : t("pg_doc_ext_err_confirm")),
    });
  };

  const docTypeLabel = useMemo(() => {
    const docType = extraction?.docType;
    if (!docType) return "";
    return docType in DOC_TYPE_KEYS ? t(DOC_TYPE_KEYS[docType] as never) : docType;
  }, [extraction?.docType, t]);

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            {t("pg_doc_ext_title")}
          </DialogTitle>
          <DialogDescription>{t("pg_doc_ext_subtitle")}</DialogDescription>
        </DialogHeader>

        <StageTrack
          stages={[t("pg_doc_ext_doctype"), t("pg_doc_ext_processing"), t("pg_doc_ext_chip_review"), t("pg_doc_ext_chip_confirmed")]}
          current={showTypePicker ? 0 : processing ? 1 : extraction?.status === "confirmed" ? 3 : 2}
          className="pt-1"
        />

        {showTypePicker && (
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">{t("pg_doc_ext_pick_hint")}</p>
            <div className="space-y-1.5">
              <Label htmlFor="ext-doctype">{t("pg_doc_ext_doctype")}</Label>
              <select
                id="ext-doctype"
                value={chosenType}
                onChange={e => setChosenType(e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-transparent px-3 text-sm"
              >
                <option value="auto">{t("pg_doc_ext_type_auto")}</option>
                {Object.entries(DOC_TYPE_KEYS).map(([value, key]) => (
                  <option key={value} value={value}>{t(key as never)}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3">
              <Button className="flex-1 gap-1.5" onClick={handleStart}>
                <Sparkles className="w-3.5 h-3.5" />
                {t("pg_doc_ext_start")}
              </Button>
              <Button variant="outline" onClick={onClose}>{t("pg_doc_ext_close")}</Button>
            </div>
          </div>
        )}

        {processing && (
          <div className="flex flex-col items-center py-10 gap-3 text-muted-foreground" aria-live="polite">
            <Loader2 className="w-6 h-6 animate-spin" />
            <p className="text-sm">{t("pg_doc_ext_processing")}</p>
            {extraction?.queuePosition != null && extraction.queuePosition > 1 && (
              <p className="text-xs">{t("pg_doc_ext_queue").replace("{n}", String(extraction.queuePosition))}</p>
            )}
          </div>
        )}

        {!processing && !showTypePicker && isLoading && !notFound && (
          <div className="space-y-3 py-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-10 w-full" />)}
          </div>
        )}

        {failed && (
          <div className="space-y-4 py-4">
            <div className="flex items-start gap-3 border border-border rounded-xl p-4 bg-red-500/5">
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium">{t("pg_doc_ext_failed")}</p>
                <p className="text-xs text-muted-foreground">
                  {extraction?.error?.startsWith("LOW_OCR_QUALITY")
                    ? t("pg_doc_ext_failed_ocr")
                    : extraction?.error?.startsWith("CLASSIFY_UNCERTAIN")
                      ? t("pg_doc_ext_failed_classify")
                      : t("pg_doc_ext_failed_generic")}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button className="flex-1 gap-1.5" onClick={handleRetry}>
                <RefreshCw className="w-3.5 h-3.5" />
                {t("pg_doc_ext_retry")}
              </Button>
              <Button variant="outline" onClick={onClose}>{t("pg_doc_ext_close")}</Button>
            </div>
          </div>
        )}

        {extraction && (extraction.status === "pending_review" || extraction.status === "confirmed") && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border border-border rounded-xl p-3 bg-muted/30">
              <div className="text-sm">
                <span className="text-muted-foreground">{t("pg_doc_ext_doctype")}: </span>
                <span className="font-medium">{docTypeLabel}</span>
              </div>
              <div className="flex items-center gap-3">
                {typeof extraction.ocrConfidence === "number" && (
                  <span className="text-xs text-muted-foreground font-mono">
                    OCR {(extraction.ocrConfidence * 100).toFixed(0)}%
                  </span>
                )}
                {typeof extraction.compositeConfidence === "number" && (
                  <span className="text-xs text-muted-foreground font-mono">
                    {t("pg_doc_ext_confidence")} {(extraction.compositeConfidence * 100).toFixed(0)}%
                  </span>
                )}
              </div>
            </div>

            {(extraction.warnings?.length ?? 0) > 0 && (
              <div className="border border-border rounded-xl p-3 bg-amber-500/5 space-y-1">
                {extraction.warnings!.map((warning, index) => (
                  <p key={index} className="text-xs text-amber-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3 h-3 flex-shrink-0" />{warning}
                  </p>
                ))}
              </div>
            )}

            <p className="text-xs text-muted-foreground">{t("pg_doc_ext_hint")}</p>

            <div className="space-y-3">
              {Object.keys(values).map(key => {
                const flag = flags[key];
                const unverified = flag === "unverified" || flag === "null" || values[key] === "";
                return (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor={`ext-${key}`} className="text-xs">{fieldLabel(key)}</Label>
                      {flag === "verified" && values[key] !== "" ? (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 flex items-center gap-1">
                          <CheckCircle className="w-2.5 h-2.5" />{t("pg_doc_ext_flag_verified")}
                        </span>
                      ) : unverified ? (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400">
                          {t("pg_doc_ext_flag_check")}
                        </span>
                      ) : null}
                    </div>
                    <Input
                      id={`ext-${key}`}
                      value={values[key]}
                      onChange={e => setValues(prev => ({ ...prev, [key]: e.target.value }))}
                      className={`${NUMERIC_FIELDS.has(key) ? "font-mono " : ""}${unverified ? "border-amber-500/50" : ""}`}
                      placeholder={unverified ? t("pg_doc_ext_placeholder_missing") : ""}
                    />
                  </div>
                );
              })}
            </div>

            {confirmError && <p className="text-sm text-destructive">{confirmError}</p>}

            <div className="flex gap-3">
              <Button className="flex-1" onClick={handleConfirm} disabled={confirm.isPending}>
                {confirm.isPending
                  ? t("pg_doc_ext_confirming")
                  : extraction.status === "confirmed"
                    ? t("pg_doc_ext_reconfirm")
                    : t("pg_doc_ext_confirm")}
              </Button>
              <Button variant="outline" onClick={onClose}>{t("pg_doc_ext_close")}</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
