import { useState } from "react";
import { useCreateEsgAssessment } from "@/api";
import { useQueryClient } from "@tanstack/react-query";
import { getGetEsgAssessmentQueryKey } from "@/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { StageTrack } from "@/components/pipeline";
import { ChevronRight, ChevronLeft, Leaf, Users, Shield, CheckCircle2 } from "lucide-react";

interface Props {
  companyId: number;
  open: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

const steps = [
  { id: 1, label: "Environmental", icon: Leaf, color: "text-emerald-400" },
  { id: 2, label: "Social", icon: Users, color: "text-blue-400" },
  { id: 3, label: "Governance", icon: Shield, color: "text-purple-400" },
  { id: 4, label: "Review", icon: CheckCircle2, color: "text-teal-400" },
];

interface FormData {
  renewableEnergyPct: string;
  wasteRecyclingPct: string;
  waterUsageReduction: string;
  carbonOffsetProgram: boolean;
  environmentalCertification: boolean;
  employeeDiversityPct: string;
  employeeTrainingHours: string;
  communityInvestment: string;
  healthSafetyPolicy: boolean;
  humanRightsPolicy: boolean;
  boardIndependencePct: string;
  antiCorruptionPolicy: boolean;
  transparencyReport: boolean;
  dataPrivacyPolicy: boolean;
  externalAudit: boolean;
}

const defaultForm: FormData = {
  renewableEnergyPct: "",
  wasteRecyclingPct: "",
  waterUsageReduction: "",
  carbonOffsetProgram: false,
  environmentalCertification: false,
  employeeDiversityPct: "",
  employeeTrainingHours: "",
  communityInvestment: "",
  healthSafetyPolicy: true,
  humanRightsPolicy: false,
  boardIndependencePct: "",
  antiCorruptionPolicy: true,
  transparencyReport: false,
  dataPrivacyPolicy: true,
  externalAudit: false,
};

function SliderInput({ label, value, onChange, unit = "%" }: { label: string; value: string; onChange: (v: string) => void; unit?: string }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <Label className="text-sm">{label}</Label>
        <span className="text-sm font-mono text-primary">{value || "0"}{unit}</span>
      </div>
      <Input
        type="number"
        min="0"
        max="100"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="h-9"
        placeholder="0"
      />
      <input
        type="range"
        min="0"
        max="100"
        value={value || "0"}
        onChange={e => onChange(e.target.value)}
        className="w-full h-1.5 bg-muted rounded-full appearance-none cursor-pointer accent-primary"
      />
    </div>
  );
}

function ToggleRow({ label, desc, value, onChange }: { label: string; desc: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <Switch checked={value} onCheckedChange={onChange} />
    </div>
  );
}

export default function EsgWizard({ companyId, open, onClose, onComplete }: Props) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(defaultForm);
  const queryClient = useQueryClient();
  const createEsg = useCreateEsgAssessment();

  const update = (key: keyof FormData, val: string | boolean) =>
    setForm(prev => ({ ...prev, [key]: val }));

  const handleSubmit = () => {
    createEsg.mutate({
      companyId,
      data: {
        renewableEnergyPct: parseFloat(form.renewableEnergyPct) || 0,
        wasteRecyclingPct: parseFloat(form.wasteRecyclingPct) || 0,
        waterUsageReduction: form.waterUsageReduction ? parseFloat(form.waterUsageReduction) : undefined,
        employeeDiversityPct: parseFloat(form.employeeDiversityPct) || 0,
        employeeTrainingHours: form.employeeTrainingHours ? parseFloat(form.employeeTrainingHours) : undefined,
        communityInvestment: form.communityInvestment ? parseFloat(form.communityInvestment) : undefined,
        boardIndependencePct: parseFloat(form.boardIndependencePct) || 0,
        antiCorruptionPolicy: form.antiCorruptionPolicy,
        transparencyReport: form.transparencyReport,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetEsgAssessmentQueryKey(companyId) });
        onComplete?.();
        onClose();
        setStep(1);
        setForm(defaultForm);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>ESG Assessment</DialogTitle>
        </DialogHeader>

        <StageTrack stages={steps.map(s => s.label)} current={step - 1} className="mb-2" />

        {step === 1 && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-emerald-400 mb-2">
              <Leaf className="w-5 h-5" />
              <h3 className="font-semibold">Environmental Indicators</h3>
            </div>
            <SliderInput label="Renewable Energy Usage" value={form.renewableEnergyPct} onChange={v => update("renewableEnergyPct", v)} />
            <SliderInput label="Waste Recycling Rate" value={form.wasteRecyclingPct} onChange={v => update("wasteRecyclingPct", v)} />
            <SliderInput label="Water Usage Reduction" value={form.waterUsageReduction} onChange={v => update("waterUsageReduction", v)} />
            <ToggleRow label="Carbon Offset Program" desc="Active program to offset carbon emissions" value={form.carbonOffsetProgram} onChange={v => update("carbonOffsetProgram", v)} />
            <ToggleRow label="Environmental Certification" desc="ISO 14001, BREEAM, or equivalent" value={form.environmentalCertification} onChange={v => update("environmentalCertification", v)} />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-blue-400 mb-2">
              <Users className="w-5 h-5" />
              <h3 className="font-semibold">Social Indicators</h3>
            </div>
            <SliderInput label="Employee Diversity" value={form.employeeDiversityPct} onChange={v => update("employeeDiversityPct", v)} />
            <div className="space-y-2">
              <Label>Employee Training Hours (per year/employee)</Label>
              <Input type="number" min="0" value={form.employeeTrainingHours} onChange={e => update("employeeTrainingHours", e.target.value)} placeholder="e.g. 40" />
            </div>
            <div className="space-y-2">
              <Label>Community Investment (USD per year)</Label>
              <Input type="number" min="0" value={form.communityInvestment} onChange={e => update("communityInvestment", e.target.value)} placeholder="e.g. 50000" />
            </div>
            <ToggleRow label="Health & Safety Policy" desc="Documented workplace H&S policy in place" value={form.healthSafetyPolicy} onChange={v => update("healthSafetyPolicy", v)} />
            <ToggleRow label="Human Rights Policy" desc="Ethical labor and supply chain standards" value={form.humanRightsPolicy} onChange={v => update("humanRightsPolicy", v)} />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-purple-400 mb-2">
              <Shield className="w-5 h-5" />
              <h3 className="font-semibold">Governance Indicators</h3>
            </div>
            <SliderInput label="Board Independence" value={form.boardIndependencePct} onChange={v => update("boardIndependencePct", v)} />
            <ToggleRow label="Anti-Corruption Policy" desc="Written policy covering bribery and corruption" value={form.antiCorruptionPolicy} onChange={v => update("antiCorruptionPolicy", v)} />
            <ToggleRow label="Transparency Report" desc="Annual sustainability or ESG report published" value={form.transparencyReport} onChange={v => update("transparencyReport", v)} />
            <ToggleRow label="Data Privacy Policy" desc="GDPR-compliant data handling policy" value={form.dataPrivacyPolicy} onChange={v => update("dataPrivacyPolicy", v)} />
            <ToggleRow label="External Audit" desc="Independent third-party ESG audit conducted" value={form.externalAudit} onChange={v => update("externalAudit", v)} />
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-teal-400 mb-2">
              <CheckCircle2 className="w-5 h-5" />
              <h3 className="font-semibold">Review & Submit</h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Environmental", items: [
                  { k: "Renewable Energy", v: form.renewableEnergyPct ? `${form.renewableEnergyPct}%` : "—" },
                  { k: "Recycling Rate", v: form.wasteRecyclingPct ? `${form.wasteRecyclingPct}%` : "—" },
                  { k: "Carbon Offset", v: form.carbonOffsetProgram ? "Yes" : "No" },
                ], color: "border-emerald-500/30 bg-emerald-500/5" },
                { label: "Social", items: [
                  { k: "Diversity", v: form.employeeDiversityPct ? `${form.employeeDiversityPct}%` : "—" },
                  { k: "Training Hrs", v: form.employeeTrainingHours || "—" },
                  { k: "H&S Policy", v: form.healthSafetyPolicy ? "Yes" : "No" },
                ], color: "border-blue-500/30 bg-blue-500/5" },
                { label: "Governance", items: [
                  { k: "Board Indep.", v: form.boardIndependencePct ? `${form.boardIndependencePct}%` : "—" },
                  { k: "Anti-Corrupt.", v: form.antiCorruptionPolicy ? "Yes" : "No" },
                  { k: "Transparency", v: form.transparencyReport ? "Yes" : "No" },
                ], color: "border-purple-500/30 bg-purple-500/5" },
              ].map(section => (
                <div key={section.label} className={`rounded-lg border p-3 ${section.color}`}>
                  <p className="text-xs font-semibold mb-2">{section.label}</p>
                  {section.items.map(item => (
                    <div key={item.k} className="flex justify-between text-xs py-0.5">
                      <span className="text-muted-foreground">{item.k}</span>
                      <span className="font-medium">{item.v}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">Atlas AI will calculate your ESG rating and provide improvement recommendations based on the data above.</p>
          </div>
        )}

        <div className="flex justify-between pt-2">
          <Button variant="outline" size="sm" onClick={() => step > 1 ? setStep(s => s - 1) : onClose()} disabled={createEsg.isPending}>
            <ChevronLeft className="w-4 h-4 mr-1" />
            {step === 1 ? "Cancel" : "Back"}
          </Button>
          {step < 4 ? (
            <Button size="sm" onClick={() => setStep(s => s + 1)}>
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button size="sm" onClick={handleSubmit} disabled={createEsg.isPending}>
              {createEsg.isPending ? "Generating..." : "Generate ESG Rating"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
