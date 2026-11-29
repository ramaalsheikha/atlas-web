import { useEffect, useState } from "react";
import { useGenerateFinancialIdentity, getGetFinancialIdentityQueryKey, getGetFinancialIdentityHistoryQueryKey, getGetCompanySummaryQueryKey } from "@/api";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";

export interface FinancialFormInitial {
  revenue?: number | null;
  netProfit?: number | null;
  totalAssets?: number | null;
  totalLiabilities?: number | null;
  cashFlow?: number | null;
  currentAssets?: number | null;
  currentLiabilities?: number | null;
}

interface Props {
  companyId: number;
  open: boolean;
  onClose: () => void;
  initial?: FinancialFormInitial;
}

function Field({ label, hint, value, onChange, required }: {
  label: string; hint?: string; value: string; onChange: (v: string) => void; required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="flex items-center gap-1">
        {label}
        {required && <span className="text-red-400">*</span>}
      </Label>
      <Input
        type="number"
        step="0.01"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="0.00"
        className="font-mono"
      />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function FinancialForm({ companyId, open, onClose, initial }: Props) {
  const { lang } = useI18n();
  const queryClient = useQueryClient();
  const generate = useGenerateFinancialIdentity();
  const ar = lang === "ar";

  const [revenue, setRevenue] = useState("");
  const [netProfit, setNetProfit] = useState("");
  const [totalAssets, setTotalAssets] = useState("");
  const [totalLiabilities, setTotalLiabilities] = useState("");
  const [cashFlow, setCashFlow] = useState("");
  const [currentAssets, setCurrentAssets] = useState("");
  const [currentLiabilities, setCurrentLiabilities] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !initial) return;
    const asText = (value?: number | null) => (value == null ? "" : String(value));
    setRevenue(asText(initial.revenue));
    setNetProfit(asText(initial.netProfit));
    setTotalAssets(asText(initial.totalAssets));
    setTotalLiabilities(asText(initial.totalLiabilities));
    setCashFlow(asText(initial.cashFlow));
    setCurrentAssets(asText(initial.currentAssets));
    setCurrentLiabilities(asText(initial.currentLiabilities));
  }, [open, initial]);

  const requiredFilled = [revenue, netProfit, totalAssets, totalLiabilities, cashFlow]
    .every(v => v.trim() !== "" && !Number.isNaN(Number(v)));

  const handleSubmit = () => {
    if (!requiredFilled) {
      setError(ar ? "أكمل جميع الحقول الإلزامية" : "Fill in all required fields");
      return;
    }
    setError(null);
    generate.mutate({
      companyId,
      data: {
        revenue: Number(revenue),
        netProfit: Number(netProfit),
        totalAssets: Number(totalAssets),
        totalLiabilities: Number(totalLiabilities),
        cashFlow: Number(cashFlow),
        currentAssets: currentAssets.trim() !== "" ? Number(currentAssets) : undefined,
        currentLiabilities: currentLiabilities.trim() !== "" ? Number(currentLiabilities) : undefined,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetFinancialIdentityQueryKey(companyId) });
        queryClient.invalidateQueries({ queryKey: getGetFinancialIdentityHistoryQueryKey(companyId) });
        queryClient.invalidateQueries({ queryKey: getGetCompanySummaryQueryKey(companyId) });
        onClose();
      },
      onError: (e) => setError(e.message),
    });
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{ar ? "توليد الهوية المالية" : "Generate Financial Identity"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          <p className="text-xs text-muted-foreground leading-relaxed">
            {ar
              ? "تُحسب جميع التقييمات والنسب حتمياً من أرقامك المدخلة. أدخل قيم آخر سنة مالية بالدينار الأردني."
              : "All ratings and ratios are computed deterministically from the figures you enter. Use last fiscal year values in JOD."}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field required label={ar ? "الإيرادات السنوية" : "Annual Revenue"} value={revenue} onChange={setRevenue} />
            <Field required label={ar ? "صافي الربح" : "Net Profit"} hint={ar ? "قد يكون سالباً" : "May be negative"} value={netProfit} onChange={setNetProfit} />
            <Field required label={ar ? "إجمالي الأصول" : "Total Assets"} value={totalAssets} onChange={setTotalAssets} />
            <Field required label={ar ? "إجمالي الالتزامات" : "Total Liabilities"} value={totalLiabilities} onChange={setTotalLiabilities} />
            <Field required label={ar ? "التدفق النقدي التشغيلي" : "Operating Cash Flow"} hint={ar ? "قد يكون سالباً" : "May be negative"} value={cashFlow} onChange={setCashFlow} />
          </div>

          <div className="border border-border rounded-xl p-4 bg-muted/30 space-y-4">
            <div>
              <p className="text-sm font-semibold">{ar ? "نسبة التداول الدقيقة (اختياري)" : "Precise Current Ratio (optional)"}</p>
              <p className="text-xs text-muted-foreground">
                {ar
                  ? "إن تُركت فارغة تُقدَّر السيولة من إجمالي الأصول والالتزامات."
                  : "If left empty, liquidity is approximated from total assets and liabilities."}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label={ar ? "الأصول المتداولة" : "Current Assets"} value={currentAssets} onChange={setCurrentAssets} />
              <Field label={ar ? "الالتزامات المتداولة" : "Current Liabilities"} value={currentLiabilities} onChange={setCurrentLiabilities} />
            </div>
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <div className="flex gap-3 pt-1">
            <Button onClick={handleSubmit} disabled={generate.isPending} className="flex-1">
              {generate.isPending
                ? (ar ? "جارٍ الحساب وكتابة التحليل…" : "Computing rating and writing insights…")
                : (ar ? "احسب التقييم" : "Compute Rating")}
            </Button>
            <Button variant="outline" onClick={onClose}>{ar ? "إلغاء" : "Cancel"}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
