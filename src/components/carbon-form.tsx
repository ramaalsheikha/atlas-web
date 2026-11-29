import { useState } from "react";
import { useCreateCarbonAccounting } from "@/api";
import { useQueryClient } from "@tanstack/react-query";
import { getGetCarbonAccountingQueryKey } from "@/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Flame, Zap, Globe } from "lucide-react";

interface Props {
  companyId: number;
  open: boolean;
  onClose: () => void;
}

function EmissionField({ label, desc, value, onChange, unit = "tCO₂e" }: {
  label: string; desc: string; value: string; onChange: (v: string) => void; unit?: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <div className="flex items-center gap-1.5">
        <Input
          type="number"
          min="0"
          step="0.01"
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-28 h-8 text-right text-sm font-mono"
          placeholder="0.00"
        />
        <span className="text-xs text-muted-foreground w-10">{unit}</span>
      </div>
    </div>
  );
}

export default function CarbonForm({ companyId, open, onClose }: Props) {
  const queryClient = useQueryClient();
  const createCarbon = useCreateCarbonAccounting();

  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [netZeroTarget, setNetZeroTarget] = useState("2040");

  const [s1, setS1] = useState({ fuel: "", fleet: "", heating: "" });
  const [s2, setS2] = useState({ electricity: "", steam: "" });
  const [s3, setS3] = useState({ supplyChain: "", businessTravel: "", logistics: "", waste: "", other: "" });

  const scope1Total = Object.values(s1).reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const scope2Total = Object.values(s2).reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const scope3Total = Object.values(s3).reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const grandTotal = scope1Total + scope2Total + scope3Total;

  const handleSubmit = () => {
    if (grandTotal === 0) return;
    createCarbon.mutate({
      companyId,
      data: {
        year: parseInt(year),
        scope1Emissions: scope1Total,
        scope2Emissions: scope2Total,
        scope3Emissions: scope3Total,
        netZeroTarget: parseInt(netZeroTarget),
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCarbonAccountingQueryKey(companyId) });
        onClose();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Carbon Accounting Entry</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Reporting Year</Label>
              <Input type="number" value={year} onChange={e => setYear(e.target.value)} min="2000" max="2030" />
            </div>
            <div className="space-y-1.5">
              <Label>Net Zero Target Year</Label>
              <Input type="number" value={netZeroTarget} onChange={e => setNetZeroTarget(e.target.value)} min="2025" max="2100" />
            </div>
          </div>

          <div className="border border-red-500/20 rounded-xl p-4 bg-red-500/5 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Flame className="w-4 h-4 text-red-400" />
              <h4 className="font-semibold text-sm text-red-400">Scope 1 — Direct Emissions</h4>
              <span className="ml-auto text-sm font-mono text-red-400">{scope1Total.toFixed(2)} tCO₂e</span>
            </div>
            <div className="space-y-3 divide-y divide-border/50">
              <EmissionField label="Fuel Combustion" desc="Natural gas, oil, coal on-site" value={s1.fuel} onChange={v => setS1(p => ({ ...p, fuel: v }))} />
              <div className="pt-3">
                <EmissionField label="Company Fleet" desc="Owned vehicles and equipment" value={s1.fleet} onChange={v => setS1(p => ({ ...p, fleet: v }))} />
              </div>
              <div className="pt-3">
                <EmissionField label="On-site Heating" desc="Boilers and HVAC" value={s1.heating} onChange={v => setS1(p => ({ ...p, heating: v }))} />
              </div>
            </div>
          </div>

          <div className="border border-orange-500/20 rounded-xl p-4 bg-orange-500/5 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-4 h-4 text-orange-400" />
              <h4 className="font-semibold text-sm text-orange-400">Scope 2 — Indirect (Purchased Energy)</h4>
              <span className="ml-auto text-sm font-mono text-orange-400">{scope2Total.toFixed(2)} tCO₂e</span>
            </div>
            <div className="space-y-3 divide-y divide-border/50">
              <EmissionField label="Purchased Electricity" desc="Grid electricity consumption" value={s2.electricity} onChange={v => setS2(p => ({ ...p, electricity: v }))} />
              <div className="pt-3">
                <EmissionField label="Steam / Heat / Cooling" desc="Purchased district energy" value={s2.steam} onChange={v => setS2(p => ({ ...p, steam: v }))} />
              </div>
            </div>
          </div>

          <div className="border border-yellow-500/20 rounded-xl p-4 bg-yellow-500/5 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Globe className="w-4 h-4 text-yellow-400" />
              <h4 className="font-semibold text-sm text-yellow-400">Scope 3 — Value Chain Emissions</h4>
              <span className="ml-auto text-sm font-mono text-yellow-400">{scope3Total.toFixed(2)} tCO₂e</span>
            </div>
            <div className="space-y-3 divide-y divide-border/50">
              <EmissionField label="Supply Chain" desc="Purchased goods and services" value={s3.supplyChain} onChange={v => setS3(p => ({ ...p, supplyChain: v }))} />
              <div className="pt-3">
                <EmissionField label="Business Travel" desc="Flights, rail, hotels" value={s3.businessTravel} onChange={v => setS3(p => ({ ...p, businessTravel: v }))} />
              </div>
              <div className="pt-3">
                <EmissionField label="Logistics & Distribution" desc="Freight and delivery" value={s3.logistics} onChange={v => setS3(p => ({ ...p, logistics: v }))} />
              </div>
              <div className="pt-3">
                <EmissionField label="Waste Generated" desc="Landfill and treatment" value={s3.waste} onChange={v => setS3(p => ({ ...p, waste: v }))} />
              </div>
              <div className="pt-3">
                <EmissionField label="Other Value Chain" desc="Remaining indirect emissions" value={s3.other} onChange={v => setS3(p => ({ ...p, other: v }))} />
              </div>
            </div>
          </div>

          <div className="bg-muted/50 rounded-xl p-4 border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">Total Carbon Footprint</p>
                <p className="text-xs text-muted-foreground">{year} reporting year</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold tabular-nums text-amber-400">{grandTotal.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">tCO₂e</p>
              </div>
            </div>
            <div className="mt-3 flex gap-3 text-xs">
              <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400"></span>Scope 1: {scope1Total.toFixed(1)}</div>
              <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-400"></span>Scope 2: {scope2Total.toFixed(1)}</div>
              <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400"></span>Scope 3: {scope3Total.toFixed(1)}</div>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <Button onClick={handleSubmit} disabled={createCarbon.isPending || grandTotal === 0} className="flex-1">
              {createCarbon.isPending ? "Saving..." : "Save Carbon Report"}
            </Button>
            <Button variant="outline" onClick={onClose}>Cancel</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
