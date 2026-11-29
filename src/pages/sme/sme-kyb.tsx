import { useState, useRef } from "react";
import {
  useListDocuments, getListDocumentsQueryKey,
  useCreateDocument,
  useMyCompanyId,
} from "@/api";
import type { DocumentType } from "@/api";
import { useQueryClient } from "@tanstack/react-query";
import { useI18n, statusLabel, type TranslationKey } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader, PipelineSteps, ProgressRail, Reveal, SectionHeading, type StageStatus } from "@/components/pipeline";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2, Clock, XCircle, Upload, Eye, RotateCcw,
  Shield, AlertTriangle, ChevronDown, ChevronUp, FileText, Info
} from "lucide-react";

type DocStatus = "verified" | "processing" | "pending" | "rejected";
type DocCategory = "company" | "tax_finance" | "legal" | "financial" | "utilities";

const CATEGORY_LABEL_KEYS: Record<DocCategory, TranslationKey> = {
  company: "sme_kyb_cat_company",
  tax_finance: "sme_kyb_cat_tax_finance",
  legal: "sme_kyb_cat_legal",
  financial: "sme_kyb_cat_financial",
  utilities: "sme_kyb_cat_utilities",
};

const CATEGORY_HEADING_KEYS: Record<DocCategory, TranslationKey> = {
  company: "sme_kyb_heading_company",
  tax_finance: "sme_kyb_heading_tax_finance",
  legal: "sme_kyb_heading_legal",
  financial: "sme_kyb_heading_financial",
  utilities: "sme_kyb_heading_utilities",
};

const REQUIRED_DOCS: { key: string; labelKey: TranslationKey; descKey: TranslationKey; required: boolean; category: DocCategory; docType: DocumentType }[] = [
  { key: "cr", labelKey: "sme_doc_cr", descKey: "sme_doc_cr_desc", required: true, category: "company", docType: "commercial_registration" },
  { key: "license", labelKey: "sme_doc_license", descKey: "sme_doc_license_desc", required: true, category: "company", docType: "municipality_license" },
  { key: "tax", labelKey: "sme_doc_tax", descKey: "sme_doc_tax_desc", required: true, category: "tax_finance", docType: "tax_clearance" },
  { key: "vat", labelKey: "sme_doc_vat", descKey: "sme_doc_vat_desc", required: false, category: "tax_finance", docType: "other" },
  { key: "social", labelKey: "sme_doc_social", descKey: "sme_doc_social_desc", required: true, category: "company", docType: "social_security_report" },
  { key: "electricity", labelKey: "sme_doc_electricity", descKey: "sme_doc_electricity_desc", required: true, category: "utilities", docType: "electricity_bill" },
  { key: "water", labelKey: "sme_doc_water", descKey: "sme_doc_water_desc", required: true, category: "utilities", docType: "water_bill" },
  { key: "payroll", labelKey: "sme_doc_payroll", descKey: "sme_doc_payroll_desc", required: true, category: "company", docType: "payroll_summary" },
  { key: "fuel", labelKey: "sme_doc_fuel", descKey: "sme_doc_fuel_desc", required: false, category: "utilities", docType: "fuel_invoice" },
  { key: "waste", labelKey: "sme_doc_waste", descKey: "sme_doc_waste_desc", required: false, category: "utilities", docType: "waste_report" },
  { key: "aoa", labelKey: "sme_doc_aoa", descKey: "sme_doc_aoa_desc", required: false, category: "legal", docType: "other" },
  { key: "ownership", labelKey: "sme_doc_ownership", descKey: "sme_doc_ownership_desc", required: true, category: "legal", docType: "other" },
  { key: "signatory", labelKey: "sme_doc_signatory", descKey: "sme_doc_signatory_desc", required: true, category: "legal", docType: "other" },
  { key: "id", labelKey: "sme_doc_id", descKey: "sme_doc_id_desc", required: true, category: "legal", docType: "owner_id" },
  { key: "bank", labelKey: "sme_doc_bank", descKey: "sme_doc_bank_desc", required: true, category: "tax_finance", docType: "other" },
  { key: "income_statement", labelKey: "sme_doc_income_statement", descKey: "sme_doc_income_statement_desc", required: true, category: "financial", docType: "income_statement" },
  { key: "balance_sheet", labelKey: "sme_doc_balance_sheet", descKey: "sme_doc_balance_sheet_desc", required: true, category: "financial", docType: "balance_sheet" },
  { key: "cash_flow_statement", labelKey: "sme_doc_cash_flow_statement", descKey: "sme_doc_cash_flow_statement_desc", required: true, category: "financial", docType: "cash_flow_statement" },
  { key: "bank_statement", labelKey: "sme_doc_bank_statement", descKey: "sme_doc_bank_statement_desc", required: true, category: "financial", docType: "bank_statement" },
];

const SLOT_PREFIX = "KYB:";

const STATUS_CONFIG: Record<DocStatus, { icon: React.ElementType; color: string; bg: string }> = {
  verified: { icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/30" },
  processing: { icon: Clock, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/30" },
  pending: { icon: Upload, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/30" },
  rejected: { icon: XCircle, color: "text-red-400", bg: "bg-red-500/10 border-red-500/30" },
};

function DocRow({ reqDoc, uploadedDoc, onFile, busy }: {
  reqDoc: typeof REQUIRED_DOCS[0];
  uploadedDoc?: { status: DocStatus; name: string; ocrExtracted?: boolean };
  onFile: (file: File) => void;
  busy: boolean;
}) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const status: DocStatus = uploadedDoc?.status ?? "pending";
  const cfg = STATUS_CONFIG[status];
  const statusText =
    busy ? t("sme_kyb_status_processing") :
    status === "processing" ? t("sme_kyb_status_processing") :
    status === "pending"
      ? (uploadedDoc ? t("sme_kyb_status_under_review") : t("sme_kyb_status_pending_upload"))
      : statusLabel(t, status);
  const pickFile = () => fileRef.current?.click();

  return (
    <div className={`relative border rounded-2xl transition-all hover:border-gold/40 ${status === "verified" ? "border-emerald-500/20 bg-emerald-500/3" : status === "rejected" ? "border-red-500/20" : "border-card-border"}`}>
      <span
        aria-hidden="true"
        className={`absolute top-7 -start-5 w-2 h-2 rounded-full ${
          status === "verified" ? "bg-emerald-500" :
          status === "rejected" ? "bg-red-500" :
          status === "processing" || busy ? "bg-gold" : "bg-muted-foreground/30"
        }`}
      />
      <div className="flex items-center gap-3 p-4">
        <div className={`p-2 rounded-lg flex-shrink-0 ${cfg.bg}`}>
          <cfg.icon className={`w-4 h-4 ${cfg.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-medium">{t(reqDoc.labelKey)}</p>
            {!reqDoc.required && <span className="text-[10px] text-muted-foreground bg-muted px-1.5 rounded">{t("sme_kyb_optional")}</span>}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{t(CATEGORY_LABEL_KEYS[reqDoc.category])}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {uploadedDoc?.ocrExtracted && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">OCR ✓</span>
          )}
          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${cfg.bg} ${cfg.color}`}>{statusText}</span>
          <button onClick={() => setExpanded(e => !e)} className="p-1 text-muted-foreground hover:text-foreground">
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>
      {expanded && (
        <div className="px-4 pb-4 border-t border-border/50 pt-3 space-y-3">
          <p className="text-xs text-muted-foreground">{t(reqDoc.descKey)}</p>
          {status === "rejected" && (
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-red-500/10 border border-red-500/20">
              <XCircle className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-red-400">{t("sme_kyb_rejected_msg")}</p>
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            accept=".pdf,.xlsx,.csv,.png,.jpg,.jpeg"
            onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }}
          />
          <div className="flex gap-2">
            {status !== "verified" ? (
              <Button size="sm" onClick={pickFile} disabled={busy} className="gap-1.5 h-8">
                <Upload className="w-3.5 h-3.5" />
                {status === "rejected" ? t("sme_kyb_reupload") : uploadedDoc ? t("sme_kyb_replace") : t("sme_kyb_upload")}
              </Button>
            ) : (
              <Button size="sm" variant="outline" onClick={pickFile} disabled={busy} className="gap-1.5 h-8">
                <RotateCcw className="w-3.5 h-3.5" />{t("sme_kyb_replace")}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SmeKyb() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const COMPANY_ID = useMyCompanyId();
  const { data: docs } = useListDocuments({ companyId: COMPANY_ID }, {
    query: { queryKey: getListDocumentsQueryKey({ companyId: COMPANY_ID }) }
  });
  const createDoc = useCreateDocument();
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const getDocForKey = (key: string) => {
    const reqDoc = REQUIRED_DOCS.find(d => d.key === key);
    const slotTag = `${SLOT_PREFIX}${key}`;
    const found = (docs ?? []).find(d =>
      d.name.startsWith(slotTag) || (reqDoc?.docType !== "other" && d.type === reqDoc?.docType));
    return found ? { status: found.status as DocStatus, name: found.name, ocrExtracted: found.ocrExtracted } : undefined;
  };

  const uploadForKey = (key: string, file: File) => {
    if (COMPANY_ID == null) return;
    const reqDoc = REQUIRED_DOCS.find(d => d.key === key);
    if (!reqDoc) return;
    setUploadingKey(key);
    createDoc.mutate({
      data: {
        companyId: COMPANY_ID,
        name: `${SLOT_PREFIX}${key} — ${file.name}`,
        type: reqDoc.docType,
        file,
      }
    }, {
      onSuccess: () => {
        toast({ title: t("sme_kyb_upload_success_title"), description: t("sme_kyb_upload_success_desc") });
      },
      onError: (error: unknown) => {
        toast({
          title: t("sme_kyb_upload_error_title"),
          description: error instanceof Error ? error.message : t("sme_kyb_upload_error_desc"),
          variant: "destructive",
        });
      },
      onSettled: () => {
        queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey({ companyId: COMPANY_ID }) });
        setUploadingKey(null);
      },
    });
  };

  const requiredKeys = REQUIRED_DOCS.filter(d => d.required);
  const verifiedCount = requiredKeys.filter(d => getDocForKey(d.key)?.status === "verified").length;
  const totalRequired = requiredKeys.length;
  const progressPct = Math.round((verifiedCount / totalRequired) * 100);

  const categories = [...new Set(REQUIRED_DOCS.map(d => d.category))];

  const uploadedCount = requiredKeys.filter(d => getDocForKey(d.key)).length;
  const processingCount = requiredKeys.filter(d => getDocForKey(d.key)?.status === "processing").length;
  const ocrCount = requiredKeys.filter(d => getDocForKey(d.key)?.ocrExtracted).length;

  const stageStatus = (done: boolean, active: boolean): StageStatus =>
    done ? "done" : active ? "active" : "pending";

  const journey = [
    {
      icon: Upload,
      title: t("sme_kyb_status_pending_upload"),
      meta: `${uploadedCount}/${totalRequired}`,
      text: t("sme_kyb_tip_1"),
      status: stageStatus(uploadedCount === totalRequired, uploadedCount < totalRequired),
    },
    {
      icon: Clock,
      title: t("sme_kyb_status_processing"),
      meta: `${ocrCount}/${totalRequired}`,
      text: t("sme_kyb_tip_2"),
      status: stageStatus(ocrCount === totalRequired, uploadedCount > 0 && ocrCount < totalRequired),
    },
    {
      icon: Eye,
      title: t("sme_kyb_status_under_review"),
      meta: `${processingCount}`,
      text: t("sme_kyb_tip_3"),
      status: stageStatus(verifiedCount === totalRequired, ocrCount > 0 && verifiedCount < totalRequired),
    },
    {
      icon: Shield,
      title: statusLabel(t, "verified"),
      meta: `${verifiedCount}/${totalRequired}`,
      text: t("sme_kyb_tip_4"),
      status: stageStatus(progressPct === 100, false),
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        kicker={t("sme_kyb_progress")}
        title={t("sme_kyb_title")}
        sub={t("sme_kyb_subtitle")}
      />

      <PipelineSteps steps={journey} />

      <Card className={progressPct === 100 ? "border-emerald-500/30" : progressPct >= 60 ? "border-gold/40" : "border-red-500/30"}>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground">{t("sme_kyb_progress")}</p>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl font-bold tabular-nums" style={{
                  color: progressPct === 100 ? "#0F5132" : progressPct >= 60 ? "#C9A24B" : "#C0392B"
                }}>{progressPct}%</span>
                <span className="text-sm text-muted-foreground">{t("sme_pct_complete")}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {t("sme_kyb_docs_verified").replace("{a}", String(verifiedCount)).replace("{b}", String(totalRequired))}
              </p>
            </div>
            <div className={`relative p-4 rounded-2xl ${progressPct === 100 ? "bg-emerald-500/10" : "bg-amber-500/10 node-pulse"}`}>
              <Shield className={`w-8 h-8 ${progressPct === 100 ? "text-emerald-400" : "text-amber-400"}`} />
            </div>
          </div>
          <ProgressRail value={progressPct} />
          {progressPct < 100 && (
            <div className="mt-3 flex items-start gap-2 p-2.5 rounded-lg bg-muted/40">
              <Info className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">
                {t("sme_kyb_unlock_prefix")} <span className="text-foreground font-medium">{t("sme_kyb_unlock_highlight")}</span> {t("sme_kyb_unlock_suffix")}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {categories.map(cat => {
        const catDocs = REQUIRED_DOCS.filter(d => d.category === cat);
        const catVerified = catDocs.filter(d => {
          const uploaded = getDocForKey(d.key);
          return uploaded?.status === "verified";
        }).length;
        return (
          <Reveal key={cat}>
            <SectionHeading
              title={t(CATEGORY_HEADING_KEYS[cat])}
              action={
                <span className="text-xs text-muted-foreground tabular-nums">
                  {t("sme_kyb_cat_count").replace("{a}", String(catVerified)).replace("{b}", String(catDocs.length))}
                </span>
              }
            />
            <div className="relative ps-5 space-y-2">
              <span aria-hidden="true" className="absolute top-2 bottom-2 start-0 w-px bg-card-border" />
              {catDocs.map(doc => (
                <DocRow
                  key={doc.key}
                  reqDoc={doc}
                  uploadedDoc={getDocForKey(doc.key)}
                  onFile={(file) => uploadForKey(doc.key, file)}
                  busy={uploadingKey === doc.key}
                />
              ))}
            </div>
          </Reveal>
        );
      })}

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-4 flex items-start gap-3">
          <FileText className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-primary mb-1">{t("sme_kyb_tips_title")}</p>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• {t("sme_kyb_tip_1")}</li>
              <li>• {t("sme_kyb_tip_2")}</li>
              <li>• {t("sme_kyb_tip_3")}</li>
              <li>• {t("sme_kyb_tip_4")}</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
