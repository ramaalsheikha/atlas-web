import { CheckCircle2, FileUp, RefreshCw, ShieldAlert } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { VerifyDocumentResult } from "@/lib/registration-verify";

export function FileField({ id, label, file, onChange }: {
  id: string;
  label: string;
  file: File | null;
  onChange: (file: File | null) => void;
}) {
  const { t } = useI18n();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-1.5">{label}</label>
      <label htmlFor={id}
        className={`flex items-center gap-3 rounded-lg border border-dashed px-4 py-3 cursor-pointer transition-colors ${file ? "border-[#C9A24B] bg-accent" : "border-input hover:bg-muted"}`}>
        <FileUp className={`w-4 h-4 flex-shrink-0 ${file ? "text-[#8A6D28] dark:text-[#C9A24B]" : "text-muted-foreground"}`} />
        <span className="min-w-0">
          <span className="block text-sm font-medium truncate">{file ? file.name : t("reg_file_upload")}</span>
          <span className="block text-xs text-muted-foreground">{file ? t("reg_file_replace") : t("reg_file_max")}</span>
        </span>
      </label>
      <input id={id} type="file" accept="application/pdf,image/png,image/jpeg" className="sr-only"
        onChange={e => onChange(e.target.files?.[0] ?? null)} />
    </div>
  );
}

export type OcrState =
  | { phase: "idle" }
  | { phase: "verifying" }
  | { phase: "verified" }
  | { phase: "mismatch"; result: VerifyDocumentResult }
  | { phase: "failed" }
  | { phase: "unavailable" };

export function OcrStatusPanel({ state, fieldLabels }: {
  state: OcrState;
  fieldLabels: Record<string, string>;
}) {
  const { t } = useI18n();

  if (state.phase === "idle") return null;

  if (state.phase === "verifying") {
    return (
      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/40 border border-border/50 rounded-lg px-3 py-2">
        <RefreshCw className="w-3.5 h-3.5 animate-spin flex-shrink-0" />
        {t("reg_ocr_verifying")}
      </div>
    );
  }

  if (state.phase === "verified") {
    return (
      <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 dark:text-emerald-300 dark:bg-emerald-900/30 dark:border-emerald-300/30 rounded-lg px-3 py-2">
        <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
        {t("reg_ocr_verified")}
      </div>
    );
  }

  if (state.phase === "mismatch") {
    const mismatches = state.result.fields.filter(f => !f.match);
    return (
      <div role="alert" className="text-xs text-red-600 bg-red-50 border border-red-200 dark:text-red-300 dark:bg-red-900/30 dark:border-red-300/30 rounded-lg px-3 py-2 space-y-2">
        <div className="flex items-center gap-2 font-medium">
          <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
          {t("reg_ocr_mismatch")}
        </div>
        <table className="w-full text-start">
          <thead>
            <tr className="text-[10px] uppercase tracking-wider opacity-70">
              <th className="text-start font-medium pe-2 py-0.5">{t("reg_ocr_field")}</th>
              <th className="text-start font-medium pe-2 py-0.5">{t("reg_ocr_entered")}</th>
              <th className="text-start font-medium py-0.5">{t("reg_ocr_extracted")}</th>
            </tr>
          </thead>
          <tbody>
            {mismatches.map(f => (
              <tr key={f.field}>
                <td className="pe-2 py-0.5 font-medium">{fieldLabels[f.field] ?? f.field}</td>
                <td className="pe-2 py-0.5">{f.expected}</td>
                <td className="py-0.5">{f.extracted ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div role="alert" className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 dark:text-red-300 dark:bg-red-900/30 dark:border-red-300/30 rounded-lg px-3 py-2">
      <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
      {state.phase === "unavailable" ? t("reg_ocr_service_down") : t("reg_ocr_failed")}
    </div>
  );
}
