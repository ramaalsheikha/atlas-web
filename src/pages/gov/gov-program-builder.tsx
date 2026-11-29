import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation, useSearch } from "wouter";
import {
  useGovProgram, getGovProgramQueryKey,
  useUpdateGovProgram,
  useCreateGovProgramWithDoc, useUpdateGovProgramWithDoc,
  useGenerateProgramDescription,
  getGovProgramsQueryKey, getGovDashboardQueryKey,
  type FundingProgram, type FundingProgramInput, type ProgramStatus,
} from "@/api";
import { useQueryClient } from "@tanstack/react-query";
import { useI18n } from "@/lib/i18n";
import { useRole } from "@/context/role-context";
import { useToast } from "@/hooks/use-toast";
import { API_BASE } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronRight, ChevronLeft, Bot, Sparkles, Check,
  Building2, DollarSign, Users, FileText, Star,
  Zap, Calendar, Eye, Rocket,
  Plus, Minus, Trash2, RefreshCw, AlertTriangle,
  CheckCircle2, Info, X, Save, Clock, Globe,
  TrendingUp, Shield, Leaf, BarChart2, MapPin,
  Upload, ChevronDown, Download
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FundingValidationReport } from "@/components/gov/funding-validation-report";
import { validateFunding, SAMPLE_FUNDING, type FundingInput, type FundingValidationResult } from "@/lib/funding-validation";
import { EligibilityRecommendationsReport } from "@/components/gov/eligibility-recommendations-report";
import { recommendEligibility, type EligibilityInput, type EligibilityPatch, type EligibilityResult } from "@/lib/eligibility-recommendations";
import { downloadProgramSummary, type ProgramExportData } from "@/lib/program-summary-export";
import { suggestDocuments } from "@/lib/program-documents";
import { estimateReach, evaluateReadiness, type ProgramReach, type ReadinessResult } from "@/lib/program-matching";
import { useListCompanies, getListCompaniesQueryKey } from "@/api";

interface Criterion { id: number; name: string; weight: number; minScore: number; aiSupport: boolean; }
interface Document { id: string; name: string; required: boolean; formats: string; selected: boolean; }

interface ProgramState {
  name: string; code: string; category: string; fundingType: string; description: string; descriptionAr: string;
  objectives: string; organization: string; organizationCustom: string;
  detailsDocument: File | null; detailsDocumentUrl: string;
  department: string; manager: string;
  email: string; status: string; openDate: string; closeDate: string; announceDate: string;
  maxBudget: string; minFunding: string; maxFunding: string; maxPerSme: string;
  maxBeneficiaries: string; fundingSource: string; disbursement: string;
  repayment: boolean; matchingContrib: boolean; graceMonths: string; interestRate: string;
  finalReviewDays: string;
  companyTypes: string[]; industries: string[]; governorates: string[];
  minAge: string; maxEmployees: string; minRevenue: string; companyStatus: string;
  womenOwned: boolean; youthOwned: boolean; startups: boolean; exportOnly: boolean;
  companyReg: boolean; taxReg: boolean; vatReg: boolean;
  documents: Document[];
  criteria: Criterion[];
  matchFields: string[];
  publishOption: string;
}

const STEPS = [
  { label: "Basic Info", icon: Building2 },
  { label: "Funding", icon: DollarSign },
  { label: "Eligibility", icon: Users },
  { label: "Documents", icon: FileText },
  { label: "Evaluation", icon: Star },
  { label: "AI Matching", icon: Zap },
  { label: "Preview", icon: Eye },
  { label: "Publish", icon: Rocket },
];

const CATEGORIES = ["Company Development", "Export Finance", "Green Economy", "Innovation & Tech", "Women Empowerment", "Youth Employment", "Agriculture", "Tourism", "Industrial Development", "Social Enterprise"];
const FUNDING_ORGS = ["JEDCO", "CBJ", "MOPIC", "Ministry of Industry", "USAID", "EIB Jordan", "World Bank", "EBRD", "Other"];
const INDUSTRIES = ["Manufacturing", "Technology", "Agriculture", "Tourism", "Healthcare", "Education", "Renewable Energy", "Construction", "Retail & Commerce", "Transportation", "Food Processing", "Creative Industries"];
const GOVERNORATES = ["Amman", "Zarqa", "Irbid", "Aqaba", "Mafraq", "Balqa", "Karak", "Madaba", "Jerash", "Ajloun", "Tafilah", "Ma'an"];
const COMPANY_STATUSES = ["Any", "Active Only", "Profitable", "Export-Ready"];
const MATCH_FIELDS = ["Financial Identity", "Funding Readiness", "AI Credit", "Risk Level", "Revenue", "Industry", "Governorate", "Business Age", "Employee Count", "ESG", "Carbon", "Previous Funding", "Compliance Status"];

const DEFAULT_DOCS: Document[] = [
  { id: "cr", name: "Commercial Registration", required: true, formats: "PDF", selected: true },
  { id: "tax", name: "Tax Registration Certificate", required: true, formats: "PDF", selected: true },
  { id: "vat", name: "VAT Certificate", required: false, formats: "PDF", selected: false },
  { id: "ss", name: "Social Security Registration", required: true, formats: "PDF", selected: true },
  { id: "aoa", name: "Articles of Association", required: false, formats: "PDF", selected: false },
  { id: "fs", name: "Financial Statements (3 Years)", required: true, formats: "PDF, XLSX", selected: true },
  { id: "bs", name: "Bank Statements (6 Months)", required: true, formats: "PDF", selected: true },
  { id: "bp", name: "Business Plan", required: true, formats: "PDF, DOCX", selected: true },
  { id: "pd", name: "Pitch Deck", required: false, formats: "PDF, PPTX", selected: false },
  { id: "feas", name: "Feasibility Study", required: false, formats: "PDF", selected: false },
  { id: "esg", name: "ESG Questionnaire", required: false, formats: "PDF, XLSX", selected: false },
  { id: "id", name: "National IDs (Owner & Manager)", required: true, formats: "PDF, JPG", selected: true },
  { id: "proj", name: "Project Proposal", required: false, formats: "PDF, DOCX", selected: false },
  { id: "quot", name: "Supplier Quotations", required: false, formats: "PDF", selected: false },
];

const DEFAULT_CRITERIA: Criterion[] = [
  { id: 1, name: "Financial Health", weight: 25, minScore: 60, aiSupport: true },
  { id: 2, name: "Business Plan Quality", weight: 20, minScore: 55, aiSupport: true },
  { id: 3, name: "Innovation & Scalability", weight: 15, minScore: 50, aiSupport: false },
  { id: 4, name: "ESG Performance", weight: 15, minScore: 40, aiSupport: true },
  { id: 5, name: "Employment Creation", weight: 15, minScore: 30, aiSupport: false },
  { id: 6, name: "Market Opportunity", weight: 10, minScore: 50, aiSupport: false },
];

function genCode(name: string) {
  const words = name.trim().toUpperCase().split(/\s+/).slice(0, 2);
  const abbr = words.map(w => w.slice(0, 3)).join("-");
  const yr = new Date().getFullYear().toString().slice(2);
  return abbr ? `${abbr}-JO${yr}` : `PROG-JO${yr}`;
}

function toNumber(value: string): number | undefined {
  if (value === "" || value == null) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

function toDateInput(value: string | null | undefined): string {
  return value ? value.slice(0, 10) : "";
}

function parseJsonArray<T>(raw: string | null | undefined): T[] | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as T[] : null;
  } catch {
    return null;
  }
}

function stateToInput(s: ProgramState): FundingProgramInput {
  return {
    name: s.name.trim(),
    category: s.category || undefined,
    fundingType: s.fundingType || undefined,
    description: s.description || undefined,
    objectives: s.objectives || undefined,
    organization: (s.organization === "Other" ? s.organizationCustom.trim() : s.organization) || undefined,
    department: s.department || undefined,
    managerName: s.manager || undefined,
    managerEmail: s.email || undefined,
    maxBudget: toNumber(s.maxBudget),
    minFunding: toNumber(s.minFunding),
    maxFunding: toNumber(s.maxFunding),
    maxBeneficiaries: toNumber(s.maxBeneficiaries),
    fundingSource: s.fundingSource || undefined,
    disbursementMethod: s.disbursement || undefined,
    graceMonths: s.repayment ? toNumber(s.graceMonths) : 0,
    interestRate: (s.fundingType === "Loan" || s.repayment) ? toNumber(s.interestRate) : 0,
    finalReviewDays: toNumber(s.finalReviewDays),
    minBusinessAgeYears: toNumber(s.minAge),
    maxEmployees: toNumber(s.maxEmployees),
    minRevenue: toNumber(s.minRevenue),
    companyStatus: s.companyStatus || COMPANY_STATUSES[0],
    womenOwned: s.womenOwned,
    youthOwned: s.youthOwned,
    startupsEligible: s.startups,
    exportOnly: s.exportOnly,
    requireCommercialRegistration: s.companyReg,
    requireTaxRegistration: s.taxReg,
    requireVatRegistration: s.vatReg,
    industries: s.industries.join(", "),
    governorates: s.governorates.join(", "),
    requiredDocuments: JSON.stringify(
      s.documents.filter(d => d.selected).map(d => ({ id: d.id, name: d.name, required: d.required, formats: d.formats }))),
    evaluationCriteria: JSON.stringify(
      s.criteria.map(c => ({ name: c.name, weight: c.weight, minScore: c.minScore, aiSupport: c.aiSupport }))),
    matchingFields: JSON.stringify(s.matchFields),
    openDate: s.openDate || null,
    closeDate: s.closeDate || null,
    announceDate: s.announceDate || null,
  };
}

function programToState(p: FundingProgram, base: ProgramState): ProgramState {
  const savedDocs = parseJsonArray<{ id: string; name: string; required: boolean; formats: string }>(p.requiredDocuments);
  const documents = savedDocs
    ? [
        ...DEFAULT_DOCS.map(d => {
          const saved = savedDocs.find(x => x.id === d.id);
          return saved ? { ...d, selected: true, required: saved.required } : { ...d, selected: false };
        }),
        ...savedDocs.filter(x => !DEFAULT_DOCS.some(d => d.id === x.id))
          .map(x => ({ id: x.id, name: x.name, required: x.required, formats: x.formats, selected: true })),
      ]
    : base.documents;

  const savedCriteria = parseJsonArray<{ name: string; weight: number; minScore?: number; aiSupport?: boolean }>(p.evaluationCriteria);
  const criteria = savedCriteria
    ? savedCriteria.map((c, i) => ({ id: i + 1, name: c.name, weight: c.weight ?? 0, minScore: c.minScore ?? 50, aiSupport: c.aiSupport ?? false }))
    : base.criteria;

  const LEGACY_LABELS: Record<string, string> = {
    "Financial Identity Score": "Financial Identity",
    "Funding Readiness Score": "Funding Readiness",
    "AI Credit Score": "AI Credit",
    "ESG Score": "ESG",
    "Carbon Score": "Carbon",
    "Risk Score": "Risk Level",
    "SME Development": "Company Development",
  };
  const savedMatchFields = parseJsonArray<string>(p.matchingFields)
    ?.map(f => LEGACY_LABELS[f] ?? f)
    .filter((f, i, arr) => arr.indexOf(f) === i);
  const splitList = (raw: string) => raw ? raw.split(",").map(x => x.trim()).filter(Boolean) : [];

  return {
    ...base,
    name: p.name,
    code: genCode(p.name),
    category: p.category === "SME Development" ? "Company Development" : p.category,
    fundingType: p.fundingType,
    description: p.description,
    objectives: p.objectives,
    organization: p.organization ? (FUNDING_ORGS.includes(p.organization) ? p.organization : "Other") : "",
    organizationCustom: p.organization && !FUNDING_ORGS.includes(p.organization) ? p.organization : "",
    detailsDocument: null,
    detailsDocumentUrl: p.programDetailsDocumentUrl ?? "",
    department: p.department,
    manager: p.managerName,
    email: p.managerEmail,
    status: p.status,
    openDate: toDateInput(p.openDate),
    closeDate: toDateInput(p.closeDate),
    announceDate: toDateInput(p.announceDate),
    maxBudget: p.maxBudget > 0 ? String(p.maxBudget) : "",
    minFunding: p.minFunding > 0 ? String(p.minFunding) : "",
    maxFunding: p.maxFunding > 0 ? String(p.maxFunding) : "",
    maxBeneficiaries: p.maxBeneficiaries > 0 ? String(p.maxBeneficiaries) : "",
    fundingSource: p.fundingSource,
    disbursement: p.disbursementMethod,
    repayment: p.graceMonths > 0 || p.interestRate > 0,
    graceMonths: p.graceMonths > 0 ? String(p.graceMonths) : "",
    interestRate: p.interestRate > 0 ? String(p.interestRate) : "",
    finalReviewDays: p.finalReviewDays > 0 ? String(p.finalReviewDays) : "",
    minAge: p.minBusinessAgeYears > 0 ? String(p.minBusinessAgeYears) : "",
    maxEmployees: p.maxEmployees > 0 ? String(p.maxEmployees) : "",
    minRevenue: p.minRevenue > 0 ? String(p.minRevenue) : "",
    companyStatus: p.companyStatus || COMPANY_STATUSES[0],
    womenOwned: p.womenOwned ?? base.womenOwned,
    youthOwned: p.youthOwned ?? base.youthOwned,
    startups: p.startupsEligible ?? base.startups,
    exportOnly: p.exportOnly ?? base.exportOnly,
    companyReg: p.requireCommercialRegistration ?? base.companyReg,
    taxReg: p.requireTaxRegistration ?? base.taxReg,
    vatReg: p.requireVatRegistration ?? base.vatReg,
    industries: splitList(p.industries),
    governorates: splitList(p.governorates),
    documents,
    criteria,
    matchFields: savedMatchFields ?? base.matchFields,
  };
}

function fundingInput(s: ProgramState): FundingInput {
  return {
    maxBudget: s.maxBudget,
    minFunding: s.minFunding,
    maxFunding: s.maxFunding,
    maxBeneficiaries: s.maxBeneficiaries,
    fundingSource: s.fundingSource,
    disbursement: s.disbursement,
    repayment: s.repayment,
    matchingContrib: s.matchingContrib,
    graceMonths: s.graceMonths,
    interestRate: s.interestRate,
  };
}

function exportData(s: ProgramState): ProgramExportData {
  return {
    code: s.code || genCode(s.name),
    name: s.name,
    status: s.status,
    category: s.category,
    fundingType: s.fundingType,
    organization: s.organization === "Other" ? s.organizationCustom : s.organization,
    department: s.department,
    manager: s.manager,
    email: s.email,
    description: s.description,
    descriptionAr: s.descriptionAr,
    objectives: s.objectives,
    openDate: s.openDate,
    closeDate: s.closeDate,
    announceDate: s.announceDate,
    maxBudget: s.maxBudget,
    minFunding: s.minFunding,
    maxFunding: s.maxFunding,
    maxBeneficiaries: s.maxBeneficiaries,
    fundingSource: s.fundingSource,
    disbursement: s.disbursement,
    repayment: s.repayment,
    matchingContrib: s.matchingContrib,
    graceMonths: s.graceMonths,
    interestRate: s.interestRate,
    finalReviewDays: s.finalReviewDays,
    minAge: s.minAge,
    maxEmployees: s.maxEmployees,
    minRevenue: s.minRevenue,
    companyStatus: s.companyStatus,
    womenOwned: s.womenOwned,
    youthOwned: s.youthOwned,
    startups: s.startups,
    exportOnly: s.exportOnly,
    industries: s.industries,
    governorates: s.governorates,
    companyReg: s.companyReg,
    taxReg: s.taxReg,
    vatReg: s.vatReg,
    documents: s.documents.filter(d => d.selected).map(d => ({ name: d.name, required: d.required, formats: d.formats })),
    criteria: s.criteria.map(c => ({ name: c.name, weight: c.weight, minScore: c.minScore, aiSupport: c.aiSupport })),
    matchFields: s.matchFields,
  };
}

function eligibilityInput(s: ProgramState): EligibilityInput {
  return {
    category: s.category,
    fundingType: s.fundingType,
    objectives: s.objectives,
    description: s.description,
    minAge: s.minAge,
    maxEmployees: s.maxEmployees,
    minRevenue: s.minRevenue,
    companyStatus: s.companyStatus,
    womenOwned: s.womenOwned,
    youthOwned: s.youthOwned,
    startups: s.startups,
    exportOnly: s.exportOnly,
    industries: s.industries,
    governorates: s.governorates,
    companyReg: s.companyReg,
    taxReg: s.taxReg,
    vatReg: s.vatReg,
    minFunding: s.minFunding,
    maxFunding: s.maxFunding,
    maxBudget: s.maxBudget,
    maxBeneficiaries: s.maxBeneficiaries,
  };
}

const AI_HINTS: Record<number, { tip: string; action: string }> = {
  0: { tip: "I can generate a professional program description based on your objectives.", action: "Generate Description" },
  1: { tip: "I'll validate your funding structure for logical consistency and flag any issues.", action: "Validate Funding" },
  2: { tip: "I check your thresholds, categories, sectors and compliance rules against each other and the funding structure, then propose fixes you can apply.", action: "Get Recommendations" },
  3: { tip: "I derive the document set from your funding type, ticket size, and the registrations you require, then mark each one required or optional.", action: "Suggest Documents" },
  4: { tip: "Evaluation weights must total 100%. I rebalance them proportionally, keeping the priorities you set.", action: "Balance Weights" },
  5: { tip: "I run your eligibility criteria against the companies registered on Atlas and report how many qualify.", action: "Run Matching" },
  6: { tip: "I re-run every readiness check across all steps and list what is still blocking publication.", action: "View Issues" },
  7: { tip: "I re-run funding, eligibility, document, weighting and readiness checks together before you publish.", action: "Final Validation" },
};

function AiPanel({ step, onGenerate, status }: { step: number; onGenerate: () => void | Promise<void>; status?: { text: string; tone: "error" | "warning" | "ok" } | null }) {
  const [open, setOpen] = useState(true);
  const [generating, setGenerating] = useState(false);
  const hint = AI_HINTS[step] ?? AI_HINTS[0];

  async function handleAction() {
    setGenerating(true);
    try {
      await onGenerate();
    } finally {
      setGenerating(false);
    }
  }

  if (!open) return (
    <button onClick={() => setOpen(true)}
      className="fixed bottom-24 end-6 z-40 w-11 h-11 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
      aria-label="Open AI assistant">
      <Bot className="w-5 h-5" />
    </button>
  );

  return (
    <div className="fixed bottom-24 end-6 z-40 w-72 rounded-2xl border border-primary/30 bg-card shadow-2xl overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 bg-primary/10 border-b border-primary/20">
        <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
          <Bot className="w-3.5 h-3.5 text-primary-foreground" />
        </div>
        <div>
          <p className="text-xs font-semibold text-primary">AI Program Assistant</p>
          <p className="text-[10px] text-muted-foreground">Step {step + 1} · {STEPS[step].label}</p>
        </div>
        <button onClick={() => setOpen(false)} className="ms-auto text-muted-foreground hover:text-foreground"><X className="w-3.5 h-3.5" /></button>
      </div>
      <div className="px-4 py-3 space-y-3">
        <p className="text-xs text-muted-foreground leading-relaxed">{hint.tip}</p>
        {status && (
          <p className={`text-xs font-medium leading-relaxed ${status.tone === "error" ? "text-red-600" : status.tone === "warning" ? "text-amber-600" : "text-emerald-600"}`}>
            {status.text}
          </p>
        )}
        <Button size="sm" className="w-full text-xs gap-1.5" onClick={handleAction} disabled={generating}>
          {generating ? <><RefreshCw className="w-3 h-3 animate-spin" />Working…</> : <><Sparkles className="w-3 h-3" />{status && step <= 2 ? "Re-run Validation" : hint.action}</>}
        </Button>
      </div>
    </div>
  );
}

function Field({ label, required, children, hint }: { label: string; required?: boolean; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-foreground mb-1.5">
        {label}{required && <span className="text-destructive ms-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
    </div>
  );
}

const inputCls = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring transition-all placeholder:text-muted-foreground";
const selectCls = `${inputCls} cursor-pointer appearance-none`;

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputCls} ${props.className ?? ""}`} />;
}

function Select({ options, value, onChange, placeholder }: { options: string[]; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <select value={value} onChange={e => onChange(e.target.value)} className={selectCls}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group">
      <div className="relative">
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="sr-only" />
        <div className={`w-10 h-5 rounded-full transition-colors ${checked ? "bg-primary" : "bg-muted"}`} />
        <div className={`absolute top-0.5 start-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`} />
      </div>
      <span className="text-sm text-foreground">{label}</span>
    </label>
  );
}

function TagChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className={`rounded-full px-3 py-1 text-xs font-medium border transition-all ${active ? "bg-primary/15 border-primary/50 text-primary" : "bg-muted/50 border-border text-muted-foreground hover:border-primary/30"}`}>
      {label}
    </button>
  );
}

function SectionCard({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <Card className="mb-5">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
          <Icon className="w-4 h-4 text-primary" />{title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}

function Step1({ s, set, fixedFundingType, generatingDesc, onGenerateDescription, descError }: {
  s: ProgramState; set: (p: Partial<ProgramState>) => void;
  fixedFundingType?: string; generatingDesc?: boolean; onGenerateDescription?: () => void; descError?: string;
}) {
  useEffect(() => { if (s.name) set({ code: genCode(s.name) }); }, [s.name]);
  const isLoan = (fixedFundingType ?? s.fundingType) === "Loan";
  return (
    <>
      <SectionCard title="Program Identity" icon={Building2}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Program Name" required>
            <Input value={s.name} onChange={e => set({ name: e.target.value })} placeholder="e.g. Company Equipment Finance Programme 2026" />
          </Field>
          <Field label="Program Code" hint="Auto-generated from name">
            <Input value={s.code} readOnly className="bg-muted/40 cursor-default" />
          </Field>
          <Field label="Program Category" required>
            <Select options={CATEGORIES} value={s.category} onChange={v => set({ category: v })} placeholder="Select category…" />
          </Field>
          <Field label="Funding Type" required hint="Set automatically based on your organization type">
            <Input value={fixedFundingType ?? s.fundingType} readOnly className="bg-muted/40 cursor-default" />
          </Field>
          {isLoan && (
            <Field label="Interest (%)" required hint="Annual interest rate applied to the loan">
              <Input type="number" min={1} max={100} step="0.1" value={s.interestRate}
                onChange={e => set({ interestRate: e.target.value })} placeholder="e.g. 6.5" />
            </Field>
          )}
        </div>
        <Field label="Description" hint="Enter objectives first, then generate a professional description with AI.">
          <div className="flex items-center justify-end mb-1.5">
            <Button type="button" size="sm" variant="outline" className="text-xs gap-1.5"
              onClick={() => onGenerateDescription?.()} disabled={generatingDesc || !s.name}>
              {generatingDesc ? <><RefreshCw className="w-3 h-3 animate-spin" />Generating…</> : <><Sparkles className="w-3 h-3" />Generate Description</>}
            </Button>
          </div>
          <textarea value={s.description} onChange={e => set({ description: e.target.value })}
            rows={4} placeholder="Describe the program's purpose, scope, and expected outcomes…"
            className={`${inputCls} resize-none`} />
          {descError && <p className="text-xs text-red-500 mt-1">{descError}</p>}
        </Field>
        <Field label="Objectives">
          <textarea value={s.objectives} onChange={e => set({ objectives: e.target.value })}
            rows={2} placeholder="List key program objectives…"
            className={`${inputCls} resize-none`} />
        </Field>
      </SectionCard>

      <SectionCard title="Responsible Organization" icon={Globe}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Funding Organization" required>
            <Select options={FUNDING_ORGS}
              value={s.organization} onChange={v => set({ organization: v })} placeholder="Select organization…" />
            {s.organization === "Other" && (
              <Input value={s.organizationCustom} onChange={e => set({ organizationCustom: e.target.value })}
                placeholder="Enter organization name" className="mt-2" />
            )}
          </Field>
          <Field label="Department">
            <Input value={s.department} onChange={e => set({ department: e.target.value })} placeholder="e.g. Company Financing Division" />
          </Field>
          <Field label="Program Manager" required>
            <Input value={s.manager} onChange={e => set({ manager: e.target.value })} placeholder="Full name" />
          </Field>
          <Field label="Official Email" required>
            <Input type="email" value={s.email} onChange={e => set({ email: e.target.value })} placeholder="program@org.jo" />
          </Field>
        </div>
      </SectionCard>

      <SectionCard title="Program Dates & Status" icon={Calendar}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Field label="Application Opens" required>
            <Input type="date" value={s.openDate} onChange={e => set({ openDate: e.target.value })} />
          </Field>
          <Field label="Application Closes" required>
            <Input type="date" value={s.closeDate} onChange={e => set({ closeDate: e.target.value })} />
          </Field>
          <Field label="Announcement Date">
            <Input type="date" value={s.announceDate} onChange={e => set({ announceDate: e.target.value })} />
          </Field>
          <Field label="Status" hint="Managed from the Publish step">
            <Input value={s.status} readOnly className="bg-muted/40 cursor-default capitalize" />
          </Field>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
          <FileText className="w-4 h-4 text-primary flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">Program Details Document</p>
            <p className="text-xs text-muted-foreground truncate">
              {s.detailsDocument
                ? s.detailsDocument.name
                : s.detailsDocumentUrl
                  ? "A details document is attached — companies can download it."
                  : "Upload a PDF describing the program. Companies will see it on the opportunity page."}
            </p>
          </div>
          {s.detailsDocumentUrl && !s.detailsDocument && (
            <a href={`${API_BASE}${s.detailsDocumentUrl}`} target="_blank" rel="noreferrer">
              <Button size="sm" variant="ghost" className="text-xs gap-1.5"><Download className="w-3.5 h-3.5" />View</Button>
            </a>
          )}
          <label>
            <input type="file" accept="application/pdf" className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) set({ detailsDocument: f }); e.target.value = ""; }} />
            <Button asChild size="sm" variant="outline" className="text-xs">
              <span>{s.detailsDocument || s.detailsDocumentUrl ? "Replace PDF" : "Upload PDF"}</span>
            </Button>
          </label>
        </div>
      </SectionCard>
    </>
  );
}

function Step2({ s, set, report, onLoadSample }: {
  s: ProgramState;
  set: (p: Partial<ProgramState>) => void;
  report?: FundingValidationResult | null;
  onLoadSample?: () => void;
}) {
  const hasFunding = Boolean(s.maxBudget || s.minFunding || s.maxFunding || s.maxBeneficiaries || s.fundingSource || s.disbursement);
  return (
    <>
      <SectionCard title="Funding Structure" icon={DollarSign}>
        {!hasFunding && onLoadSample && (
          <div className="mb-4 flex items-center gap-3 flex-wrap rounded-lg border border-dashed border-primary/30 bg-primary/5 px-3 py-2.5">
            <Info className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <p className="text-xs text-muted-foreground flex-1 min-w-[200px]">
              Load an example structure to see how the assistant checks the numbers against each other.
            </p>
            <Button variant="outline" size="sm" className="text-xs h-7" onClick={onLoadSample}>Load example</Button>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Total Program Budget (JOD)" required>
            <Input type="number" value={s.maxBudget} onChange={e => set({ maxBudget: e.target.value })} placeholder="e.g. 5,000,000" />
          </Field>
          <Field label="Minimum Funding per Company (JOD)">
            <Input type="number" value={s.minFunding} onChange={e => set({ minFunding: e.target.value })} placeholder="e.g. 10,000" />
          </Field>
          <Field label="Maximum Funding per Company (JOD)" required>
            <Input type="number" value={s.maxFunding} onChange={e => set({ maxFunding: e.target.value })} placeholder="e.g. 250,000" />
          </Field>
          <Field label="Maximum Beneficiaries">
            <Input type="number" value={s.maxBeneficiaries} onChange={e => set({ maxBeneficiaries: e.target.value })} placeholder="e.g. 50" />
          </Field>
          <Field label="Funding Source" required>
            <Select options={["Government Budget", "International Grant", "Development Fund", "Bank Lending Window", "Public-Private Partnership", "Donor Contribution"]}
              value={s.fundingSource} onChange={v => set({ fundingSource: v })} placeholder="Select source…" />
          </Field>
          <Field label="Disbursement Method" required>
            <Select options={["Single Payment", "Milestone-Based", "Monthly", "Quarterly", "Annual"]}
              value={s.disbursement} onChange={v => set({ disbursement: v })} placeholder="Select method…" />
          </Field>
          <Field label="Final Review Days" hint="Working days needed to review company information before a decision.">
            <Input type="number" min="0" value={s.finalReviewDays}
              onChange={e => set({ finalReviewDays: e.target.value })} placeholder="e.g. 14" />
          </Field>
        </div>
      </SectionCard>

      <SectionCard title="Repayment & Terms" icon={TrendingUp}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Toggle checked={s.repayment} onChange={v => set({ repayment: v })} label="Repayment Required" />
            <Toggle checked={s.matchingContrib} onChange={v => set({ matchingContrib: v })} label="Matching Contribution Required" />
          </div>
          {s.repayment && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
              <Field label="Grace Period (Months)">
                <Input type="number" value={s.graceMonths} onChange={e => set({ graceMonths: e.target.value })} placeholder="e.g. 6" />
              </Field>
              <Field label="Interest / Profit Rate (%)">
                <Input type="number" step="0.1" value={s.interestRate} onChange={e => set({ interestRate: e.target.value })} placeholder="e.g. 4.5" />
              </Field>
            </div>
          )}
        </div>
      </SectionCard>

      {report
        ? <FundingValidationReport result={report} />
        : s.maxBudget && (
          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
            <p className="text-xs font-semibold text-primary mb-2 flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" />Derived Budget Figures</p>
            <div className="grid grid-cols-3 gap-3 text-center">
              {(() => {
                const m = validateFunding(fundingInput(s)).metrics;
                return [
                  { label: "Beneficiaries", val: m.effectiveBeneficiaries > 0 ? String(m.effectiveBeneficiaries) : "—" },
                  { label: "Avg. Grant", val: m.averageGrant > 0 ? `JOD ${Math.round(m.averageGrant).toLocaleString("en-US")}` : "—" },
                  { label: "Budget Utilisation", val: m.budget > 0 ? `${(m.utilisation * 100).toFixed(1)}%` : "—" },
                ];
              })().map(({ label, val }) => (
                <div key={label} className="bg-card rounded-lg p-2.5 border border-border">
                  <p className="text-base font-bold text-foreground">{val}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{label}</p>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground mt-2">Run <span className="font-medium text-primary">Validate Funding</span> in the assistant for the full consistency report.</p>
          </div>
        )}
    </>
  );
}

function Step3({ s, set, report, onApply }: {
  s: ProgramState;
  set: (p: Partial<ProgramState>) => void;
  report?: EligibilityResult | null;
  onApply?: (patch: EligibilityPatch) => void;
}) {
  function toggle(field: keyof ProgramState, val: string) {
    const arr = (s[field] as string[]);
    set({ [field]: arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val] } as Partial<ProgramState>);
  }
  return (
    <>
      <SectionCard title="Company Eligibility" icon={Users}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Field label="Min. Company Age (Years)">
            <Input type="number" value={s.minAge} onChange={e => set({ minAge: e.target.value })} placeholder="e.g. 2" />
          </Field>
          <Field label="Max. Employees">
            <Input type="number" value={s.maxEmployees} onChange={e => set({ maxEmployees: e.target.value })} placeholder="e.g. 250" />
          </Field>
          <Field label="Min. Annual Revenue (JOD)">
            <Input type="number" value={s.minRevenue} onChange={e => set({ minRevenue: e.target.value })} placeholder="e.g. 50,000" />
          </Field>
          <Field label="Company Status">
            <Select options={COMPANY_STATUSES} value={s.companyStatus} onChange={v => set({ companyStatus: v })} />
          </Field>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">Special Categories</p>
          <div className="flex flex-wrap gap-2">
            <Toggle checked={s.womenOwned} onChange={v => set({ womenOwned: v })} label="Women-Owned" />
            <Toggle checked={s.youthOwned} onChange={v => set({ youthOwned: v })} label="Youth-Owned" />
            <Toggle checked={s.startups} onChange={v => set({ startups: v })} label="Startups Eligible" />
            <Toggle checked={s.exportOnly} onChange={v => set({ exportOnly: v })} label="Export Companies Only" />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Eligible Industries" icon={BarChart2}>
        <div className="flex flex-wrap gap-2">
          {INDUSTRIES.map(ind => (
            <TagChip key={ind} label={ind} active={s.industries.includes(ind)} onClick={() => toggle("industries", ind)} />
          ))}
        </div>
        {s.industries.length === 0 && <p className="text-xs text-muted-foreground">No industries selected = all industries eligible</p>}
      </SectionCard>

      <SectionCard title="Eligible Governorates" icon={MapPin}>
        <div className="flex flex-wrap gap-2">
          {GOVERNORATES.map(g => (
            <TagChip key={g} label={g} active={s.governorates.includes(g)} onClick={() => toggle("governorates", g)} />
          ))}
        </div>
        {s.governorates.length === 0 && <p className="text-xs text-muted-foreground">No governorates selected = all Jordan eligible</p>}
      </SectionCard>

      <SectionCard title="Compliance Requirements" icon={Shield}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Toggle checked={s.companyReg} onChange={v => set({ companyReg: v })} label="Commercial Registration" />
          <Toggle checked={s.taxReg} onChange={v => set({ taxReg: v })} label="Tax Registration" />
          <Toggle checked={s.vatReg} onChange={v => set({ vatReg: v })} label="VAT Registration" />
        </div>
      </SectionCard>

      {report && onApply && <EligibilityRecommendationsReport result={report} onApply={onApply} />}
    </>
  );
}

function Step4({ s, set }: { s: ProgramState; set: (p: Partial<ProgramState>) => void }) {
  function toggle(id: string) {
    set({ documents: s.documents.map(d => d.id === id ? { ...d, selected: !d.selected } : d) });
  }
  function toggleRequired(id: string) {
    set({ documents: s.documents.map(d => d.id === id ? { ...d, required: !d.required } : d) });
  }
  const selected = s.documents.filter(d => d.selected);
  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-semibold">{selected.length} documents selected</p>
          <p className="text-xs text-muted-foreground">{selected.filter(d => d.required).length} required · {selected.filter(d => !d.required).length} optional</p>
        </div>
        <Button size="sm" variant="outline" className="text-xs gap-1.5"><Plus className="w-3.5 h-3.5" />Add Custom</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {s.documents.map(doc => (
          <div key={doc.id}
            className={`rounded-xl border p-3.5 cursor-pointer transition-all ${doc.selected ? "border-primary/40 bg-primary/5" : "border-border bg-card hover:border-border/60"}`}
            onClick={() => toggle(doc.id)}>
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border-2 flex-shrink-0 transition-colors ${doc.selected ? "bg-primary border-primary" : "border-border"}`}>
                {doc.selected && <Check className="w-3 h-3 text-primary-foreground" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{doc.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{doc.formats}</p>
              </div>
              {doc.selected && (
                <button type="button" onClick={e => { e.stopPropagation(); toggleRequired(doc.id); }}
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 transition-colors ${doc.required ? "bg-destructive/10 border-destructive/30 text-destructive" : "bg-muted border-border text-muted-foreground"}`}>
                  {doc.required ? "Required" : "Optional"}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function Step5({ s, set }: { s: ProgramState; set: (p: Partial<ProgramState>) => void }) {
  const total = s.criteria.reduce((a, c) => a + c.weight, 0);
  const balanced = total === 100;

  function update(id: number, field: keyof Criterion, val: number | boolean) {
    set({ criteria: s.criteria.map(c => c.id === id ? { ...c, [field]: val } : c) });
  }
  function remove(id: number) {
    set({ criteria: s.criteria.filter(c => c.id !== id) });
  }
  function add() {
    const newId = Math.max(0, ...s.criteria.map(c => c.id)) + 1;
    set({ criteria: [...s.criteria, { id: newId, name: "New Criterion", weight: 0, minScore: 50, aiSupport: false }] });
  }

  return (
    <>
      <div className={`flex items-center justify-between p-3.5 rounded-xl border mb-5 ${balanced ? "border-emerald-500/30 bg-emerald-500/5" : "border-amber-500/30 bg-amber-500/5"}`}>
        <div className="flex items-center gap-2">
          {balanced ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertTriangle className="w-4 h-4 text-amber-600" />}
          <span className={`text-sm font-semibold ${balanced ? "text-emerald-600" : "text-amber-600"}`}>
            Total Weight: {total}% {balanced ? "(Valid)" : "(Must equal 100%)"}
          </span>
        </div>
        <Button size="sm" variant="outline" className="text-xs gap-1.5" onClick={add}><Plus className="w-3.5 h-3.5" />Add Criterion</Button>
      </div>

      <div className="space-y-3">
        {s.criteria.map(c => (
          <Card key={c.id} className="overflow-hidden">
            <CardContent className="p-4">
              <div className="grid grid-cols-12 gap-3 items-center">
                <div className="col-span-12 sm:col-span-4">
                  <input value={c.name} onChange={e => update(c.id, "name", e.target.value as unknown as number)}
                    className={`${inputCls} font-medium`} />
                </div>
                <div className="col-span-5 sm:col-span-3">
                  <label className="block text-[10px] text-muted-foreground mb-1">Weight %</label>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => update(c.id, "weight", Math.max(0, c.weight - 5))} className="w-7 h-7 rounded border border-border flex items-center justify-center hover:bg-muted"><Minus className="w-3 h-3" /></button>
                    <input type="number" value={c.weight} onChange={e => update(c.id, "weight", Number(e.target.value))}
                      className="w-14 text-center rounded border border-input bg-background py-1 text-sm font-bold outline-none focus:ring-1 focus:ring-ring" />
                    <button type="button" onClick={() => update(c.id, "weight", Math.min(100, c.weight + 5))} className="w-7 h-7 rounded border border-border flex items-center justify-center hover:bg-muted"><Plus className="w-3 h-3" /></button>
                  </div>
                </div>
                <div className="col-span-5 sm:col-span-3">
                  <label className="block text-[10px] text-muted-foreground mb-1">Min. Rating /100</label>
                  <Input type="number" min={0} max={100} value={c.minScore} onChange={e => update(c.id, "minScore", Number(e.target.value))} />
                </div>
                <div className="col-span-10 sm:col-span-1 flex items-center justify-start sm:justify-center pt-4">
                  <button type="button" onClick={() => update(c.id, "aiSupport", !c.aiSupport)}
                    className={`flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded-full border transition-colors ${c.aiSupport ? "bg-primary/10 border-primary/30 text-primary" : "bg-muted border-border text-muted-foreground"}`}>
                    <Bot className="w-2.5 h-2.5" />AI
                  </button>
                </div>
                <div className="col-span-2 sm:col-span-1 flex justify-end">
                  <button type="button" onClick={() => remove(c.id)} className="text-muted-foreground hover:text-destructive transition-colors p-1"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className="mt-3">
                <div className="w-full h-1.5 rounded-full bg-muted">
                  <div className="h-1.5 rounded-full bg-primary transition-all" style={{ width: `${c.weight}%` }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}

function Step6({ s, set, reach, loading, error }: {
  s: ProgramState; set: (p: Partial<ProgramState>) => void;
  reach: ProgramReach | null; loading: boolean; error: boolean;
}) {
  function toggleMatch(field: string) {
    set({ matchFields: s.matchFields.includes(field) ? s.matchFields.filter(f => f !== field) : [...s.matchFields, field] });
  }

  const appliedFilters = reach?.filters.filter(f => f.applied) ?? [];

  return (
    <>
      <SectionCard title="AI Matching Parameters" icon={Zap}>
        <p className="text-sm text-muted-foreground mb-3">Select which Atlas data fields to use when matching eligible companies.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {MATCH_FIELDS.map(f => (
            <TagChip key={f} label={f} active={s.matchFields.includes(f)} onClick={() => toggleMatch(f)} />
          ))}
        </div>
      </SectionCard>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : error || !reach ? (
        <Card className="mb-5">
          <CardContent className="p-5 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium">Company data unavailable</p>
              <p className="text-xs text-muted-foreground mt-1">
                Reach cannot be estimated right now. Run the assistant again once the company directory loads.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : reach.evaluated === 0 ? (
        <Card className="mb-5">
          <CardContent className="p-5 flex items-start gap-3">
            <Info className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium">No companies registered yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Reach figures appear here once companies register on Atlas. Nothing is estimated from sample data.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            {[
              { label: `Eligible of ${reach.evaluated} registered`, val: String(reach.eligible), icon: Users, color: "text-primary" },
              { label: "Avg. criteria met", val: `${reach.avgCriteriaMet}%`, icon: Star, color: "text-amber-600" },
              {
                label: reach.capacityLabel === "budget" ? "Companies fundable at max ticket" : "Beneficiary cap",
                val: reach.fundedCapacity != null ? reach.fundedCapacity.toLocaleString() : "—",
                icon: TrendingUp,
                color: "text-emerald-500",
              },
              {
                label: "Avg. financial identity of eligible",
                val: reach.avgFinancialIdentity != null ? `${reach.avgFinancialIdentity}/100` : "—",
                icon: CheckCircle2,
                color: "text-blue-500",
              },
            ].map(({ label, val, icon: Icon, color }) => (
              <Card key={label}>
                <CardContent className="p-4">
                  <Icon className={`w-5 h-5 mb-2 ${color}`} />
                  <p className={`text-xl font-bold ${color}`}>{val}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <SectionCard title="Eligible companies by governorate" icon={MapPin}>
            {reach.byGovernorate.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4">
                No registered company matches the current criteria. Relax a threshold and run the assistant again.
              </p>
            ) : (
              <div className="space-y-2">
                {reach.byGovernorate.map(row => (
                  <div key={row.governorate} className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground w-24 truncate">{row.governorate}</span>
                    <div className="flex-1 h-2 rounded-full bg-muted">
                      <div className="h-2 rounded-full bg-primary/70" style={{ width: `${row.share}%` }} />
                    </div>
                    <span className="text-xs font-medium w-16 text-end">{row.count} · {row.share}%</span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard title="What each criterion excludes" icon={BarChart2}>
            {appliedFilters.length === 0 ? (
              <p className="text-xs text-muted-foreground py-2">
                No eligibility thresholds set — every registered company qualifies.
              </p>
            ) : (
              <div className="space-y-2">
                {appliedFilters.map(filter => (
                  <div key={filter.label} className="flex items-center justify-between text-sm border-b border-border pb-1.5 last:border-0 last:pb-0">
                    <span className="text-muted-foreground">{filter.label}</span>
                    <span className="font-medium tabular-nums">
                      {filter.excluded} of {reach.evaluated} excluded
                    </span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </>
      )}
    </>
  );
}

function Step7({ s, readiness, reach, fundingReport, eligibilityReport }: {
  s: ProgramState; readiness: ReadinessResult; reach: ProgramReach | null;
  fundingReport: FundingValidationResult | null; eligibilityReport: EligibilityResult | null;
}) {
  const score = readiness.score;
  const checks = readiness.checks.map(check => ({ ok: check.ok, label: check.label }));
  const passed = readiness.passed;

  const risks: Array<{ level: string; text: string; color: string }> = [];
  readiness.blockingIssues.forEach(issue => risks.push({
    level: "Blocking",
    text: `${issue.label} — resolve on step ${issue.step + 1} before publishing.`,
    color: "text-red-600 bg-red-500/8 border-red-500/20",
  }));
  if (fundingReport && fundingReport.errors > 0) risks.push({
    level: "Funding",
    text: `${fundingReport.errors} blocking issue${fundingReport.errors === 1 ? "" : "s"} in the funding structure · consistency ${fundingReport.score}/100.`,
    color: "text-red-600 bg-red-500/8 border-red-500/20",
  });
  if (eligibilityReport && eligibilityReport.errors > 0) risks.push({
    level: "Eligibility",
    text: `${eligibilityReport.errors} conflict${eligibilityReport.errors === 1 ? "" : "s"} between eligibility criteria · coherence ${eligibilityReport.score}/100.`,
    color: "text-red-600 bg-red-500/8 border-red-500/20",
  });
  readiness.reviewIssues.forEach(issue => risks.push({
    level: "Review",
    text: `${issue.label} — recommended before publishing (step ${issue.step + 1}).`,
    color: "text-amber-600 bg-amber-500/8 border-amber-500/20",
  }));
  if (reach && reach.evaluated > 0 && reach.eligible === 0) risks.push({
    level: "Reach",
    text: `No company among the ${reach.evaluated} registered on Atlas meets every criterion as written.`,
    color: "text-amber-600 bg-amber-500/8 border-amber-500/20",
  });
  if (risks.length === 0) risks.push({
    level: "Clear",
    text: "Every readiness, funding and eligibility check passed. Nothing is blocking publication.",
    color: "text-emerald-600 bg-emerald-500/8 border-emerald-500/20",
  });

  const impact = [
    {
      val: reach ? String(reach.eligible) : "—",
      label: reach ? `Eligible of ${reach.evaluated} registered` : "Eligible companies",
    },
    {
      val: reach?.fundedCapacity != null ? reach.fundedCapacity.toLocaleString() : "—",
      label: reach?.capacityLabel === "beneficiaries" ? "Beneficiary cap" : "Fundable at max ticket",
    },
    {
      val: reach?.avgFinancialIdentity != null ? `${reach.avgFinancialIdentity}/100` : "—",
      label: "Avg. financial identity",
    },
    {
      val: reach?.avgEsg != null ? `${reach.avgEsg}/100` : "—",
      label: "Avg. ESG rating",
    },
  ];

  return (
    <>
      <Card className="mb-5">
        <CardContent className="p-5">
          <div className="flex items-center gap-5">
            <div className="relative w-20 h-20 flex-shrink-0">
              <svg viewBox="0 0 80 80" className="w-20 h-20 -rotate-90">
                <circle cx="40" cy="40" r="32" fill="none" stroke="var(--muted)" strokeWidth="8" />
                <circle cx="40" cy="40" r="32" fill="none" stroke="var(--primary)" strokeWidth="8"
                  strokeDasharray={`${score / 100 * 2 * Math.PI * 32} ${2 * Math.PI * 32}`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold text-primary">{score}</span>
              </div>
            </div>
            <div>
              <p className="text-base font-bold">Program Readiness</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                {passed}/{checks.length} validation checks passed · {readiness.blockingIssues.length === 0 ? "Ready to publish" : `${readiness.blockingIssues.length} blocking`}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {readiness.blockingIssues.length === 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 font-medium">No blocking issues</span>
                )}
                {reach && reach.evaluated > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                    {reach.eligible} of {reach.evaluated} registered companies eligible
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Validation Checklist" icon={CheckCircle2}>
          <div className="space-y-2">
            {checks.map(({ ok, label }) => (
              <div key={label} className={`flex items-center gap-2.5 text-sm p-2 rounded-lg ${ok ? "text-foreground" : "text-amber-600 bg-amber-500/5"}`}>
                {ok
                  ? <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  : <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />}
                {label}
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Program Summary" icon={FileText}>
          <div className="space-y-3 text-sm">
            {[
              { label: "Name", val: s.name || "—" },
              { label: "Type", val: s.fundingType || "—" },
              { label: "Budget", val: s.maxBudget ? `JOD ${Number(s.maxBudget).toLocaleString()}` : "—" },
              { label: "Max per Company", val: s.maxFunding ? `JOD ${Number(s.maxFunding).toLocaleString()}` : "—" },
              { label: "Opens", val: s.openDate || "—" },
              { label: "Closes", val: s.closeDate || "—" },
              { label: "Documents", val: `${s.documents.filter(d => d.selected).length} selected` },
              { label: "AI matching fields", val: `${s.matchFields.length} selected` },
            ].map(({ label, val }) => (
              <div key={label} className="flex justify-between border-b border-border pb-1.5 last:border-0 last:pb-0">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium text-end max-w-[55%] truncate">{val}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Reach on registered companies" icon={Leaf}>
          <div className="grid grid-cols-2 gap-3">
            {impact.map(({ val, label }) => (
              <div key={label} className="p-3 rounded-xl bg-muted/40 border border-border text-center">
                <p className="text-lg font-bold text-primary">{val}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Outstanding issues" icon={Shield}>
          <div className="space-y-2.5">
            {risks.map(({ level, text, color }) => (
              <div key={`${level}-${text}`} className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs ${color}`}>
                <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                <div><span className="font-bold">[{level}]</span> {text}</div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </>
  );
}

function Step8({ s, set }: { s: ProgramState; set: (p: Partial<ProgramState>) => void }) {
  const checks = [
    { ok: !!s.name, label: "Program name" },
    { ok: !!s.organization, label: "Sponsoring organization" },
    { ok: !!s.maxBudget, label: "Total budget" },
    { ok: !!s.openDate && !!s.closeDate, label: "Application period" },
    { ok: s.criteria.reduce((a, c) => a + c.weight, 0) === 100, label: "Evaluation criteria balanced" },
    { ok: s.documents.some(d => d.selected && d.required), label: "Required documents set" },
  ];
  const critical = checks.filter(c => !c.ok);
  const canPublish = critical.length === 0;

  return (
    <>
      <Card className={`mb-5 border-2 ${canPublish ? "border-emerald-500/40" : "border-amber-500/40"}`}>
        <CardContent className="p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${canPublish ? "bg-emerald-500/15" : "bg-amber-500/15"}`}>
              {canPublish ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <AlertTriangle className="w-5 h-5 text-amber-600" />}
            </div>
            <div>
              <p className="font-semibold">{canPublish ? "AI Validation Passed" : "Resolve Issues Before Publishing"}</p>
              <p className="text-xs text-muted-foreground">{critical.length === 0 ? "All critical checks passed — program is ready." : `${critical.length} critical issue(s) require attention.`}</p>
            </div>
          </div>
          <div className="space-y-2">
            {checks.map(({ ok, label }) => (
              <div key={label} className={`flex items-center gap-2 text-sm ${ok ? "text-muted-foreground" : "text-amber-600"}`}>
                {ok ? <Check className="w-4 h-4 text-emerald-500" /> : <X className="w-4 h-4 text-amber-600" />}
                {label}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <SectionCard title="Publish Options" icon={Rocket}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { id: "draft", label: "Save as Draft", desc: "Save progress, not visible to companies", icon: Save, color: "border-border" },
            { id: "schedule", label: "Schedule Publication", desc: `Go live on ${s.openDate || "selected date"}`, icon: Clock, color: "border-blue-500/40" },
            { id: "publish", label: "Publish Immediately", desc: "Live now — visible to all eligible companies", icon: Rocket, color: "border-primary/40", disabled: !canPublish },
            { id: "duplicate", label: "Duplicate Program", desc: "Clone this program as a new draft", icon: RefreshCw, color: "border-border" },
          ].map(({ id, label, desc, icon: Icon, color, disabled }) => (
            <button key={id} type="button" disabled={disabled}
              onClick={() => set({ publishOption: id })}
              className={`rounded-xl border-2 p-4 text-start transition-all ${s.publishOption === id ? "border-primary bg-primary/5" : color} ${disabled ? "opacity-40 cursor-not-allowed" : "hover:border-primary/50 cursor-pointer"}`}>
              <Icon className={`w-5 h-5 mb-2 ${s.publishOption === id ? "text-primary" : "text-muted-foreground"}`} />
              <p className="text-sm font-semibold">{label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
            </button>
          ))}
        </div>

        {s.publishOption === "schedule" && (
          <div className="mt-4 pt-4 border-t border-border">
            <Field label="Schedule Date & Time">
              <Input type="datetime-local" defaultValue={s.openDate ? `${s.openDate}T09:00` : ""} />
            </Field>
          </div>
        )}
      </SectionCard>
    </>
  );
}

const INITIAL_STATE: ProgramState = {
  name: "", code: "", category: "", fundingType: "", description: "", descriptionAr: "", objectives: "",
  organization: "", organizationCustom: "", detailsDocument: null, detailsDocumentUrl: "",
  department: "", manager: "", email: "",
  status: "draft", openDate: "", closeDate: "", announceDate: "",
  maxBudget: "", minFunding: "", maxFunding: "", maxPerSme: "", maxBeneficiaries: "",
  fundingSource: "", disbursement: "", repayment: false, matchingContrib: false,
  graceMonths: "", interestRate: "", finalReviewDays: "", companyTypes: [], industries: [], governorates: [],
  minAge: "", maxEmployees: "", minRevenue: "", companyStatus: COMPANY_STATUSES[0],
  womenOwned: false, youthOwned: false, startups: false, exportOnly: false,
  companyReg: true, taxReg: true, vatReg: false,
  documents: DEFAULT_DOCS,
  criteria: DEFAULT_CRITERIA,
  matchFields: ["Financial Identity", "Funding Readiness", "Industry", "Governorate", "ESG"],
  publishOption: "draft",
};

export default function GovProgramBuilder() {
  const { t, lang } = useI18n();
  const { role } = useRole();
  const { toast } = useToast();
  const fixedFundingType = role === "bank" ? "Loan" : "Grant";
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [saveError, setSaveError] = useState("");
  const [aiFlash, setAiFlash] = useState(false);
  const [generatingDesc, setGeneratingDesc] = useState(false);
  const [fundingChecked, setFundingChecked] = useState(false);
  const [eligibilityChecked, setEligibilityChecked] = useState(false);
  const [descError, setDescError] = useState("");
  const [state, setState] = useState<ProgramState>(INITIAL_STATE);

  const {
    data: companies, isLoading: companiesLoading, isError: companiesError,
  } = useListCompanies({ query: { queryKey: getListCompaniesQueryKey() } });

  const search = useSearch();
  const [location, navigate] = useLocation();
  const programsPath = location.startsWith("/bank") ? "/bank/programs" : "/gov/programs";
  const urlId = new URLSearchParams(search).get("id");
  const [programId, setProgramId] = useState<number | undefined>(urlId ? Number(urlId) : undefined);
  const [hydrated, setHydrated] = useState(false);

  const queryClient = useQueryClient();
  const updateProgram = useUpdateGovProgram();
  const createProgramWithDoc = useCreateGovProgramWithDoc();
  const updateProgramWithDoc = useUpdateGovProgramWithDoc();
  const generateProgramDescription = useGenerateProgramDescription();
  const { data: existing, isLoading: loadingExisting, isError: loadFailed } = useGovProgram(programId, {
    query: { queryKey: getGovProgramQueryKey(programId) }
  });

  const dirtyRef = useRef(false);
  const persistRef = useRef<() => Promise<void>>(async () => {});

  const set = useCallback((patch: Partial<ProgramState>) => {
    dirtyRef.current = true;
    setState(s => ({ ...s, ...patch }));
  }, []);

  useEffect(() => {
    if (existing && !hydrated) {
      setState(programToState(existing, INITIAL_STATE));
      dirtyRef.current = false;
      setHydrated(true);
    }
  }, [existing, hydrated]);

  useEffect(() => {
    if (programId == null && state.fundingType !== fixedFundingType) {
      setState(s => ({ ...s, fundingType: fixedFundingType }));
    }
  }, [programId, fixedFundingType, state.fundingType]);

  const isClosed = state.status === "closed";

  async function persist(statusChange?: ProgramStatus, opts: { manual?: boolean } = {}): Promise<FundingProgram | null> {
    if (!state.name.trim()) {
      if (statusChange || opts.manual) {
        setSaveError("Program name is required before saving.");
        toast({
          title: "Nothing saved yet",
          description: "Add a programme name in Basic Info — it is the minimum required to create a draft.",
          variant: "destructive",
        });
        setStep(0);
      }
      return null;
    }
    if (isClosed) {
      if (opts.manual) {
        toast({ title: "Programme is closed", description: "Closed programmes cannot be edited or saved.", variant: "destructive" });
      }
      return null;
    }
    setSaving(true);
    setSaveError("");
    try {
      let result: FundingProgram;
      const doc = state.detailsDocument;
      if (programId == null) {
        result = await createProgramWithDoc.mutateAsync({ data: stateToInput(state), document: doc });
        setProgramId(result.id);
        if (statusChange && statusChange !== "draft") {
          result = await updateProgram.mutateAsync({ id: result.id, data: { status: statusChange } });
        }
      } else {
        const payload = stateToInput(state);
        const data = statusChange && statusChange !== state.status ? { ...payload, status: statusChange } : payload;
        result = doc
          ? await updateProgramWithDoc.mutateAsync({ id: programId, data, document: doc })
          : await updateProgram.mutateAsync({ id: programId, data });
      }
      if (doc) setState(s => ({ ...s, detailsDocument: null, detailsDocumentUrl: result.programDetailsDocumentUrl ?? s.detailsDocumentUrl }));
      dirtyRef.current = false;
      setLastSaved(new Date());
      setState(s => ({ ...s, status: result.status }));
      queryClient.invalidateQueries({ queryKey: getGovProgramsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGovDashboardQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGovProgramQueryKey(result.id) });
      if (opts.manual) {
        toast({
          title: result.status === "draft" ? "Draft saved" : "Programme saved",
          description: `${result.name} · ${genCode(result.name)} — open it any time from Funding Programs.`,
        });
      }
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Saving failed. Please try again.";
      setSaveError(msg);
      if (opts.manual) toast({ title: "Could not save draft", description: msg, variant: "destructive" });
      return null;
    } finally {
      setSaving(false);
    }
  }
  persistRef.current = async () => { await persist(); };

  useEffect(() => {
    if (!dirtyRef.current || !state.name.trim() || isClosed) return;
    const t = setTimeout(() => { void persistRef.current(); }, 2500);
    return () => clearTimeout(t);
  }, [state, isClosed]);

  async function handleFinalize() {
    if (state.publishOption === "publish" || state.publishOption === "schedule") {
      const total = state.criteria.reduce((a, c) => a + c.weight, 0);
      if (state.publishOption === "publish" && total !== 100) {
        setSaveError("Evaluation criteria weights must total 100% before publishing.");
        setStep(4);
        return;
      }
      const result = await persist(state.publishOption === "publish" ? "published" : "scheduled", { manual: true });
      if (result) navigate(programsPath);
      return;
    }
    if (state.publishOption === "duplicate") {
      setProgramId(undefined);
      setHydrated(true);
      dirtyRef.current = true;
      setState(s => ({ ...s, name: `${s.name} (Copy)`, status: "draft", publishOption: "draft" }));
      setStep(0);
      return;
    }
    const result = await persist("draft", { manual: true });
    if (result) navigate(programsPath);
  }

  async function generateDescription() {
    if (generatingDesc) return;
    setDescError("");
    setGeneratingDesc(true);
    try {
      const res = await generateProgramDescription.mutateAsync({
        data: {
          name: state.name || undefined,
          category: state.category || undefined,
          objectives: state.objectives || undefined,
          fundingType: fixedFundingType,
        },
      });
      set({ description: res.descriptionEn, descriptionAr: res.descriptionAr });
      setAiFlash(true);
      setTimeout(() => setAiFlash(false), 1000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Description generation failed.";
      setDescError(msg);
      toast({ title: "Could not generate description", description: msg, variant: "destructive" });
    } finally {
      setGeneratingDesc(false);
    }
  }

  async function handleAiGenerate() {
    if (step === 0) {
      await generateDescription();
      return;
    }
    if (step === 1) {
      setFundingChecked(true);
      const result = validateFunding(fundingInput(state));
      toast({
        title: result.errors > 0
          ? `${result.errors} blocking issue${result.errors === 1 ? "" : "s"} found`
          : result.warnings > 0
            ? `${result.warnings} item${result.warnings === 1 ? "" : "s"} to review`
            : "Funding structure is consistent",
        description: `${result.checksRun} checks run · consistency ${result.score}/100`,
        variant: result.errors > 0 ? "destructive" : undefined,
      });
    }
    if (step === 2) {
      setEligibilityChecked(true);
      const result = recommendEligibility(eligibilityInput(state));
      const actionable = result.recommendations.filter(r => r.patch && r.severity !== "info").length;
      toast({
        title: result.recommendations.length === 0
          ? "Eligibility criteria are coherent"
          : `${result.recommendations.length} recommendation${result.recommendations.length === 1 ? "" : "s"} ready`,
        description: result.recommendations.length === 0
          ? `${result.checksRun} checks run · coherence ${result.score}/100`
          : `${result.errors} conflict · ${result.warnings} review · ${actionable} one-click fix${actionable === 1 ? "" : "es"} · coherence ${result.score}/100`,
        variant: result.errors > 0 ? "destructive" : undefined,
      });
    }
    if (step === 3) applyDocumentSuggestions();
    if (step === 4) balanceWeights();
    if (step === 5) reportMatching();
    if (step === 6) reportReadiness();
    if (step === 7) runFinalValidation();
    setAiFlash(true);
    setTimeout(() => setAiFlash(false), 1000);
  }

  function applyDocumentSuggestions() {
    const rules = suggestDocuments({
      fundingType: state.fundingType,
      category: state.category,
      companyStatus: state.companyStatus,
      maxFunding: state.maxFunding,
      repayment: state.repayment,
      companyReg: state.companyReg,
      taxReg: state.taxReg,
      vatReg: state.vatReg,
      minRevenue: state.minRevenue,
      startups: state.startups,
    });

    let added = 0;
    let promoted = 0;
    const documents = state.documents.map(doc => {
      const rule = rules.find(r => r.id === doc.id);
      if (!rule) return doc;
      if (!doc.selected) added += 1;
      else if (rule.required && !doc.required) promoted += 1;
      return { ...doc, selected: true, required: doc.selected ? doc.required || rule.required : rule.required };
    });

    set({ documents });

    const requiredCount = documents.filter(d => d.selected && d.required).length;
    toast({
      title: added === 0 && promoted === 0
        ? "Document set already matches the programme"
        : `${added} document${added === 1 ? "" : "s"} added`,
      description: added === 0 && promoted === 0
        ? `${rules.length} rules checked · ${requiredCount} required documents on file.`
        : `${promoted} marked required · ${requiredCount} required in total, derived from ${state.fundingType || "the funding type"} and your eligibility settings.`,
    });
  }

  function balanceWeights() {
    if (state.criteria.length === 0) {
      toast({
        title: "No criteria to balance",
        description: "Add at least one evaluation criterion first.",
        variant: "destructive",
      });
      return;
    }

    const total = state.criteria.reduce((sum, c) => sum + c.weight, 0);
    if (total === 100) {
      toast({ title: "Weights already total 100%", description: `${state.criteria.length} criteria, no change needed.` });
      return;
    }

    const base = total > 0
      ? state.criteria.map(c => ({ ...c, weight: Math.floor((c.weight / total) * 100) }))
      : state.criteria.map(c => ({ ...c, weight: Math.floor(100 / state.criteria.length) }));

    const remainder = 100 - base.reduce((sum, c) => sum + c.weight, 0);
    const largestIndex = base.reduce((best, c, i) => c.weight > base[best].weight ? i : best, 0);
    base[largestIndex] = { ...base[largestIndex], weight: base[largestIndex].weight + remainder };

    set({ criteria: base });
    toast({
      title: "Weights rebalanced to 100%",
      description: `Was ${total}% across ${state.criteria.length} criteria · proportions preserved.`,
    });
  }

  function reportMatching() {
    if (companiesError || !reach) {
      toast({
        title: "Company data unavailable",
        description: "Reach cannot be estimated until the company directory loads.",
        variant: "destructive",
      });
      return;
    }
    if (reach.evaluated === 0) {
      toast({
        title: "No companies registered yet",
        description: "Reach is computed from registered companies. Nothing is estimated from sample data.",
      });
      return;
    }

    const applied = reach.filters.filter(f => f.applied).length;
    toast({
      title: `${reach.eligible} of ${reach.evaluated} registered companies eligible`,
      description: `${applied} criteri${applied === 1 ? "on" : "a"} applied · average ${reach.avgCriteriaMet}% of criteria met`,
      variant: reach.eligible === 0 ? "destructive" : undefined,
    });
  }

  function reportReadiness() {
    const blocking = readiness.blockingIssues.length;
    const review = readiness.reviewIssues.length;
    toast({
      title: blocking === 0
        ? review === 0 ? "All readiness checks passed" : `${review} item${review === 1 ? "" : "s"} to review`
        : `${blocking} blocking issue${blocking === 1 ? "" : "s"}`,
      description: blocking > 0
        ? readiness.blockingIssues.map(i => `${i.label} (step ${i.step + 1})`).join(" · ")
        : review > 0
          ? readiness.reviewIssues.map(i => `${i.label} (step ${i.step + 1})`).join(" · ")
          : `${readiness.checks.length} checks run · readiness ${readiness.score}/100`,
      variant: blocking > 0 ? "destructive" : undefined,
    });
  }

  function runFinalValidation() {
    setFundingChecked(true);
    setEligibilityChecked(true);
    const funding = validateFunding(fundingInput(state));
    const eligibility = recommendEligibility(eligibilityInput(state));
    const blocking = readiness.blockingIssues.length + funding.errors + eligibility.errors;
    const review = readiness.reviewIssues.length + funding.warnings + eligibility.warnings;

    toast({
      title: blocking === 0
        ? review === 0 ? "Ready to publish" : `Publishable · ${review} item${review === 1 ? "" : "s"} to review`
        : `${blocking} blocking issue${blocking === 1 ? "" : "s"} before publishing`,
      description: [
        `readiness ${readiness.score}/100`,
        `funding ${funding.score}/100`,
        `eligibility ${eligibility.score}/100`,
        reach && reach.evaluated > 0 ? `${reach.eligible} of ${reach.evaluated} companies eligible` : null,
      ].filter(Boolean).join(" · "),
      variant: blocking > 0 ? "destructive" : undefined,
    });
  }

  function handleDownloadSummary() {
    if (!state.name.trim()) {
      toast({
        title: "Nothing to download yet",
        description: "Add a programme name in Basic Info before exporting the summary.",
        variant: "destructive",
      });
      setStep(0);
      return;
    }
    downloadProgramSummary(exportData(state), lang);
    toast({ title: "Summary downloaded", description: "Open the file in a browser and print to PDF to share it." });
  }

  function applyEligibilityPatch(patch: EligibilityPatch) {
    set(patch as Partial<ProgramState>);
    setAiFlash(true);
    setTimeout(() => setAiFlash(false), 600);
    toast({ title: "Applied", description: "Eligibility criteria updated. Re-run the assistant to re-check." });
  }

  const fundingReport: FundingValidationResult | null = fundingChecked ? validateFunding(fundingInput(state)) : null;
  const eligibilityReport: EligibilityResult | null = eligibilityChecked ? recommendEligibility(eligibilityInput(state)) : null;

  const reach: ProgramReach | null = companies
    ? estimateReach(companies, {
      minAge: state.minAge,
      maxEmployees: state.maxEmployees,
      minRevenue: state.minRevenue,
      industries: state.industries,
      governorates: state.governorates,
      maxFunding: state.maxFunding,
      maxBudget: state.maxBudget,
      maxBeneficiaries: state.maxBeneficiaries,
    })
    : null;

  const readiness: ReadinessResult = evaluateReadiness({
    name: state.name,
    organization: state.organization === "Other" ? state.organizationCustom : state.organization,
    fundingType: state.fundingType,
    category: state.category,
    description: state.description,
    maxBudget: state.maxBudget,
    minFunding: state.minFunding,
    maxFunding: state.maxFunding,
    openDate: state.openDate,
    closeDate: state.closeDate,
    documentsSelected: state.documents.filter(d => d.selected).length,
    requiredDocuments: state.documents.filter(d => d.selected && d.required).length,
    weightTotal: state.criteria.reduce((sum, c) => sum + c.weight, 0),
    matchFields: state.matchFields.length,
    industries: state.industries.length,
    governorates: state.governorates.length,
  });

  const assistantStatus: { text: string; tone: "error" | "warning" | "ok" } | null = (() => {
    if (step === 3) {
      const selected = state.documents.filter(d => d.selected);
      const required = selected.filter(d => d.required).length;
      if (selected.length === 0) return { text: "No documents selected yet", tone: "warning" as const };
      return {
        text: `${selected.length} selected · ${required} required · ${selected.length - required} optional`,
        tone: required > 0 ? ("ok" as const) : ("warning" as const),
      };
    }
    if (step === 4) {
      const total = state.criteria.reduce((sum, c) => sum + c.weight, 0);
      return {
        text: `${state.criteria.length} criteria · weights total ${total}%`,
        tone: total === 100 ? ("ok" as const) : ("warning" as const),
      };
    }
    if (step === 5) {
      if (companiesLoading) return { text: "Loading registered companies…", tone: "warning" as const };
      if (companiesError || !reach) return { text: "Company directory unavailable", tone: "error" as const };
      if (reach.evaluated === 0) return { text: "No companies registered on Atlas yet", tone: "warning" as const };
      return {
        text: `${reach.eligible} of ${reach.evaluated} eligible · avg ${reach.avgCriteriaMet}% of criteria met`,
        tone: reach.eligible === 0 ? ("error" as const) : ("ok" as const),
      };
    }
    if (step === 6 || step === 7) {
      const blocking = readiness.blockingIssues.length;
      const review = readiness.reviewIssues.length;
      return {
        text: blocking > 0
          ? `${blocking} blocking · ${review} to review · readiness ${readiness.score}/100`
          : review > 0
            ? `${review} to review · readiness ${readiness.score}/100`
            : `All ${readiness.checks.length} checks passed · readiness ${readiness.score}/100`,
        tone: blocking > 0 ? ("error" as const) : review > 0 ? ("warning" as const) : ("ok" as const),
      };
    }
    return null;
  })();


  function loadSampleFunding() {
    set({ ...SAMPLE_FUNDING });
    setFundingChecked(false);
  }

  const StepComponents = [Step1, Step2, Step3, Step4, Step5, Step6, Step7, Step8];
  const CurrentStep = StepComponents[step] as (props: {
    s: ProgramState; set: (p: Partial<ProgramState>) => void;
  }) => React.ReactElement;

  if (programId != null && (loadingExisting || (!hydrated && !loadFailed))) {
    return (
      <div className="space-y-4">
        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
      </div>
    );
  }

  if (programId != null && loadFailed) {
    return (
      <Card className="flex flex-col items-center justify-center py-16 gap-3">
        <AlertTriangle className="w-8 h-8 text-muted-foreground opacity-30" />
        <p className="text-sm text-muted-foreground">This programme could not be loaded.</p>
        <Button variant="outline" size="sm" onClick={() => navigate(programsPath)}>Back to programmes</Button>
      </Card>
    );
  }

  return (
    <div className="flex flex-col min-h-full -m-6 lg:-m-8">

      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b border-border px-6 py-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3">
          <span>Government Fund</span>
          <ChevronRight className="w-3 h-3" />
          <span>Funding Programs</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground font-medium">Create Program</span>
          {state.name && <><ChevronRight className="w-3 h-3" /><span className="text-primary font-medium truncate max-w-[160px]">{state.name}</span></>}
          <div className="ms-auto flex items-center gap-2">
            {saving
              ? <><RefreshCw className="w-3 h-3 animate-spin text-primary" /><span className="text-primary">Saving…</span></>
              : lastSaved
                ? <><Save className="w-3 h-3 text-emerald-500" /><span className="text-emerald-600">Saved {lastSaved.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></>
                : <><Save className="w-3 h-3" /><span>Auto-save on</span></>
            }
          </div>
        </div>

        <div className="overflow-x-auto -mx-1 px-1">
          <div className="flex items-center gap-0 min-w-max">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              const done = i < step;
              const active = i === step;
              return (
                <div key={i} className="flex items-center">
                  <button type="button" onClick={() => setStep(i)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${active ? "bg-accent text-amber-700 dark:text-amber-300" : done ? "text-emerald-600 hover:bg-emerald-500/5" : "text-muted-foreground hover:text-foreground"}`}>
                    <div className={`relative w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 border ${active ? "border-gold text-amber-600 dark:text-amber-300 node-pulse" : done ? "bg-emerald-500 border-emerald-500 text-white" : "border-card-border"}`}>
                      {done ? <Check className="w-3 h-3" /> : <Icon className="w-3 h-3" />}
                    </div>
                    <span className="hidden sm:inline">{s.label}</span>
                  </button>
                  {i < STEPS.length - 1 && <div className={`h-px w-4 flex-shrink-0 ${i < step ? "bg-emerald-500/50" : i === step ? "bg-gold/60" : "bg-card-border"}`} />}
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative mt-2 h-0.5 bg-muted rounded-full overflow-hidden">
          <div className="h-0.5 bg-gold rounded-full transition-all duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          <div className="absolute inset-0 stage-shimmer" />
        </div>
      </div>

      <div className="px-6 pt-6 pb-2 lg:px-8">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">{t("org_gov_program_builder_title")}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Step {step + 1} of {STEPS.length} — {STEPS[step].label}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium capitalize ${state.status === "published" ? "border-emerald-500/30 text-emerald-600 bg-emerald-500/8" : state.status === "scheduled" ? "border-blue-500/30 text-blue-600 bg-blue-500/8" : state.status === "closed" ? "border-red-500/30 text-red-600 bg-red-500/8" : "border-border text-muted-foreground bg-muted/50"}`}>
              {state.status}
            </span>
            {state.name && <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded">{state.code}</span>}
          </div>
        </div>
      </div>

      <div className={`flex-1 px-6 py-4 lg:px-8 transition-opacity ${aiFlash ? "opacity-80" : "opacity-100"}`}>
        <div className="max-w-4xl">
          {step === 0 ? (
            <Step1 s={state} set={set} fixedFundingType={fixedFundingType}
              generatingDesc={generatingDesc} onGenerateDescription={() => { void generateDescription(); }} descError={descError} />
          ) : step === 1 ? (
            <Step2 s={state} set={set} report={fundingReport} onLoadSample={loadSampleFunding} />
          ) : step === 2 ? (
            <Step3 s={state} set={set} report={eligibilityReport} onApply={applyEligibilityPatch} />
          ) : step === 5 ? (
            <Step6 s={state} set={set} reach={reach} loading={companiesLoading} error={companiesError} />
          ) : step === 6 ? (
            <Step7 s={state} readiness={readiness} reach={reach}
              fundingReport={fundingReport} eligibilityReport={eligibilityReport} />
          ) : (
            <CurrentStep s={state} set={set} />
          )}
        </div>
      </div>

      <div className="sticky bottom-0 z-30 bg-background/95 backdrop-blur border-t border-border px-6 py-3 lg:px-8">
        <div className="max-w-4xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
              className="gap-1.5"><ChevronLeft className="w-4 h-4" />Back</Button>
            <Button variant="outline" size="sm" className="gap-1.5"
              disabled={saving || isClosed}
              onClick={() => { void persist(undefined, { manual: true }); }}>
              <Save className="w-3.5 h-3.5" />{saving ? "Saving…" : "Save Draft"}
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground gap-1.5"
              onClick={handleDownloadSummary}>
              <Download className="w-3.5 h-3.5" /><span className="hidden sm:inline">Download</span>
            </Button>
            {saveError && <span className="text-xs text-red-500 max-w-xs truncate">{saveError}</span>}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground hidden md:block">
              Step {step + 1} / {STEPS.length}
            </span>
            {step < STEPS.length - 1 ? (
              <Button size="sm" onClick={() => setStep(s => Math.min(STEPS.length - 1, s + 1))} className="gap-1.5">
                Continue <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button size="sm" className="gap-1.5 bg-emerald-600 hover:bg-emerald-500"
                disabled={saving || isClosed}
                onClick={() => { void handleFinalize(); }}>
                <Rocket className="w-4 h-4" />
                {saving ? "Saving…" : state.publishOption === "publish" ? "Publish Program" : state.publishOption === "schedule" ? "Schedule" : state.publishOption === "duplicate" ? "Duplicate" : "Save Draft"}
              </Button>
            )}
          </div>
        </div>
      </div>

      <AiPanel step={step} onGenerate={handleAiGenerate}
        status={step === 1 && fundingReport
          ? {
            text: fundingReport.errors > 0
              ? `${fundingReport.errors} blocking · ${fundingReport.warnings} review · consistency ${fundingReport.score}/100`
              : fundingReport.warnings > 0
                ? `${fundingReport.warnings} to review · consistency ${fundingReport.score}/100`
                : `All ${fundingReport.checksRun} checks passed · consistency ${fundingReport.score}/100`,
            tone: fundingReport.errors > 0 ? "error" : fundingReport.warnings > 0 ? "warning" : "ok",
          }
          : step === 2 && eligibilityReport
            ? {
              text: eligibilityReport.recommendations.length === 0
                ? `All ${eligibilityReport.checksRun} checks passed · coherence ${eligibilityReport.score}/100`
                : `${eligibilityReport.recommendations.length} recommendation${eligibilityReport.recommendations.length === 1 ? "" : "s"} below · coherence ${eligibilityReport.score}/100`,
              tone: eligibilityReport.errors > 0 ? "error" : eligibilityReport.warnings > 0 ? "warning" : "ok",
            }
            : assistantStatus} />
    </div>
  );
}
