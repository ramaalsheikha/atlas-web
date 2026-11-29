export type EligibilityIssueSeverity = "error" | "warning" | "info";

export interface EligibilityPatch {
  minAge?: string;
  maxEmployees?: string;
  minRevenue?: string;
  womenOwned?: boolean;
  youthOwned?: boolean;
  startups?: boolean;
  exportOnly?: boolean;
  industries?: string[];
  governorates?: string[];
  companyReg?: boolean;
  taxReg?: boolean;
  vatReg?: boolean;
}

export interface EligibilityRecommendation {
  id: string;
  severity: EligibilityIssueSeverity;
  field: string;
  title: string;
  detail: string;
  fix: string;
  patch?: EligibilityPatch;
  patchLabel?: string;
}

export interface EligibilityMetrics {
  breadth: number;
  industryFactor: number;
  governorateFactor: number;
  ageFactor: number;
  employeeFactor: number;
  revenueFactor: number;
  exclusivityFactor: number;
  statusFactor: number;
  complianceFactor: number;
  constraintsActive: number;
  awardToRevenue: number;
  industriesSelected: number;
  governoratesSelected: number;
}

export type EligibilityVerdict = "blocked" | "review" | "pass";

export interface EligibilityResult {
  metrics: EligibilityMetrics;
  recommendations: EligibilityRecommendation[];
  errors: number;
  warnings: number;
  score: number;
  verdict: EligibilityVerdict;
  checksRun: number;
  suggestedIndustries: string[];
}

export interface EligibilityInput {
  category: string;
  fundingType: string;
  objectives: string;
  description: string;
  minAge: string;
  maxEmployees: string;
  minRevenue: string;
  companyStatus: string;
  womenOwned: boolean;
  youthOwned: boolean;
  startups: boolean;
  exportOnly: boolean;
  industries: string[];
  governorates: string[];
  companyReg: boolean;
  taxReg: boolean;
  vatReg: boolean;
  minFunding: string;
  maxFunding: string;
  maxBudget: string;
  maxBeneficiaries: string;
}

const CHECK_COUNT = 22;

const INDUSTRY_KEYWORDS: Record<string, string[]> = {
  Manufacturing: ["manufactur", "factory", "industrial", "production line", "تصنيع", "صناع"],
  Technology: ["technolog", "software", "digital", "ict", "fintech", "saas", "تقني", "رقم"],
  Agriculture: ["agricultur", "farm", "irrigation", "agri", "زراع"],
  Tourism: ["tourism", "hospitality", "hotel", "heritage site", "سياح"],
  Healthcare: ["health", "clinic", "medical", "pharma", "صح"],
  Education: ["education", "training", "school", "vocational", "تعليم", "تدريب"],
  "Renewable Energy": ["renewable", "solar", "energy efficiency", "photovoltaic", "طاقة"],
  Construction: ["construction", "contracting", "infrastructure", "بناء", "إنشاء"],
  "Retail & Commerce": ["retail", "commerce", "wholesale", "e-commerce", "تجار"],
  Transportation: ["transport", "logistics", "freight", "نقل", "لوجست"],
  "Food Processing": ["food processing", "agro-processing", "food industry", "تصنيع غذائ", "أغذي"],
  "Creative Industries": ["creative", "media", "design", "animation", "إبداع"],
};

const STATUS_FACTORS: Record<string, number> = {
  "Any": 1,
  "Active Only": 0.9,
  "Profitable": 0.5,
  "Export-Ready": 0.3,
};

const TOTAL_INDUSTRIES = Object.keys(INDUSTRY_KEYWORDS).length;
const TOTAL_GOVERNORATES = 12;

const YOUTH_KEYWORDS = ["youth", "young entrepreneur", "graduate", "شباب"];
const WOMEN_KEYWORDS = ["women", "woman", "female", "gender", "مرأة", "نساء"];
const STARTUP_KEYWORDS = ["startup", "start-up", "early stage", "early-stage", "incubat", "accelerat", "ريادي", "ناشئ"];
const EXPORT_KEYWORDS = ["export", "foreign market", "international market", "تصدير"];

const jod = (v: number) => `JOD ${Math.round(v).toLocaleString("en-US")}`;

function num(v: string): number {
  const n = Number(String(v).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
}

function corpus(s: EligibilityInput): string {
  return `${s.objectives} ${s.description} ${s.category}`.toLowerCase();
}

function hasAny(text: string, keywords: string[]): boolean {
  return keywords.some(k => text.includes(k));
}

export function suggestIndustries(s: EligibilityInput): string[] {
  const text = corpus(s);
  return Object.entries(INDUSTRY_KEYWORDS)
    .filter(([, keywords]) => hasAny(text, keywords))
    .map(([industry]) => industry);
}

function ageFactor(minAge: number): number {
  if (minAge <= 0) return 1;
  if (minAge <= 2) return 0.9;
  if (minAge <= 5) return 0.75;
  return 0.55;
}

function employeeFactor(maxEmployees: number): number {
  if (maxEmployees <= 0) return 1;
  if (maxEmployees >= 100) return 1;
  if (maxEmployees >= 20) return 0.85;
  if (maxEmployees >= 5) return 0.6;
  return 0.4;
}

function revenueFactor(minRevenue: number): number {
  if (minRevenue <= 0) return 1;
  if (minRevenue <= 50_000) return 0.9;
  if (minRevenue <= 250_000) return 0.75;
  if (minRevenue <= 1_000_000) return 0.55;
  return 0.4;
}

function computeMetrics(s: EligibilityInput): EligibilityMetrics {
  const minAge = num(s.minAge);
  const maxEmployees = num(s.maxEmployees);
  const minRevenue = num(s.minRevenue);
  const maxFunding = num(s.maxFunding);

  const industryFactor = s.industries.length > 0 ? Math.sqrt(s.industries.length / TOTAL_INDUSTRIES) : 1;
  const governorateFactor = s.governorates.length > 0 ? Math.sqrt(s.governorates.length / TOTAL_GOVERNORATES) : 1;
  const exclusivityFactor = s.exportOnly ? 0.3 : 1;
  const statusFactor = STATUS_FACTORS[s.companyStatus] ?? 1;
  const complianceFactor = (s.vatReg ? 0.7 : 1) * (s.taxReg ? 0.95 : 1);

  const factors = [
    industryFactor,
    governorateFactor,
    ageFactor(minAge),
    employeeFactor(maxEmployees),
    revenueFactor(minRevenue),
    exclusivityFactor,
    statusFactor,
    complianceFactor,
  ];

  const constraintsActive = [
    s.industries.length > 0 && s.industries.length < TOTAL_INDUSTRIES,
    s.governorates.length > 0 && s.governorates.length < TOTAL_GOVERNORATES,
    minAge > 0,
    maxEmployees > 0,
    minRevenue > 0,
    s.exportOnly,
    statusFactor < 1,
    s.companyReg,
    s.taxReg,
    s.vatReg,
  ].filter(Boolean).length;

  return {
    breadth: Math.round(factors.reduce((a, f) => a * f, 1) * 100),
    industryFactor,
    governorateFactor,
    ageFactor: ageFactor(minAge),
    employeeFactor: employeeFactor(maxEmployees),
    revenueFactor: revenueFactor(minRevenue),
    exclusivityFactor,
    statusFactor,
    complianceFactor,
    constraintsActive,
    awardToRevenue: minRevenue > 0 && maxFunding > 0 ? maxFunding / minRevenue : 0,
    industriesSelected: s.industries.length,
    governoratesSelected: s.governorates.length,
  };
}

export function recommendEligibility(s: EligibilityInput): EligibilityResult {
  const m = computeMetrics(s);
  const text = corpus(s);
  const minAge = num(s.minAge);
  const maxEmployees = num(s.maxEmployees);
  const minRevenue = num(s.minRevenue);
  const maxFunding = num(s.maxFunding);
  const maxBeneficiaries = num(s.maxBeneficiaries);
  const suggestedIndustries = suggestIndustries(s);

  const recommendations: EligibilityRecommendation[] = [];
  const add = (r: EligibilityRecommendation) => recommendations.push(r);

  if (!s.companyReg) {
    add({
      id: "ELG-01", severity: "error", field: "Compliance Requirements",
      title: "Commercial registration is not required",
      detail: "Commercial registration is the identity anchor for every downstream check: KYB verification, document matching and award contracting all resolve against the registration number.",
      fix: "Require commercial registration for all applicants.",
      patch: { companyReg: true }, patchLabel: "Require commercial registration",
    });
  }

  if (s.startups && minAge >= 3) {
    add({
      id: "ELG-02", severity: "error", field: "Min. Company Age / Startups Eligible",
      title: "Startups are eligible but the age floor excludes them",
      detail: `"Startups Eligible" is on while the minimum company age is ${minAge} years. Companies in their first ${minAge} years are filtered out before the startup flag is ever read, so the two rules cancel each other.`,
      fix: "Drop the age floor to 0–1 years, or turn the startup flag off.",
      patch: { minAge: "0" }, patchLabel: "Set age floor to 0",
    });
  }

  if (s.startups && minRevenue >= 100_000) {
    add({
      id: "ELG-03", severity: "error", field: "Min. Annual Revenue / Startups Eligible",
      title: "Revenue floor is above startup range",
      detail: `A ${jod(minRevenue)} turnover floor sits above what a pre-revenue or early-revenue company reports, so the startup flag admits a population the revenue rule then rejects.`,
      fix: "Remove the revenue floor for this programme, or drop the startup flag.",
      patch: { minRevenue: "" }, patchLabel: "Clear revenue floor",
    });
  }

  if (m.awardToRevenue > 1) {
    add({
      id: "ELG-04", severity: "warning", field: "Min. Annual Revenue vs. Maximum Funding",
      title: `Maximum award is ${m.awardToRevenue.toFixed(1)}× the revenue floor`,
      detail: `A company sitting exactly at the ${jod(minRevenue)} floor can receive up to ${jod(maxFunding)} — more than its full annual turnover. Absorption capacity and repayment capacity both break down at that ratio.`,
      fix: `Raise the revenue floor to about ${jod(maxFunding)}, or lower the per-company ceiling.`,
      patch: { minRevenue: String(Math.round(maxFunding)) }, patchLabel: `Set floor to ${jod(maxFunding)}`,
    });
  }

  if (s.exportOnly && !s.vatReg) {
    add({
      id: "ELG-05", severity: "warning", field: "Export Companies Only / VAT Registration",
      title: "Export-only programme without VAT registration",
      detail: "Export activity is evidenced through customs declarations and VAT records. Without a VAT registration requirement there is no consistent document to verify export status against.",
      fix: "Require VAT registration so export volumes can be verified.",
      patch: { vatReg: true }, patchLabel: "Require VAT registration",
    });
  }

  if (s.vatReg && minRevenue > 0 && minRevenue < 50_000) {
    add({
      id: "ELG-06", severity: "warning", field: "VAT Registration / Min. Annual Revenue",
      title: "VAT requirement sits above the revenue floor it is paired with",
      detail: `The floor admits companies from ${jod(minRevenue)}, but companies at that turnover are often below the statutory VAT registration threshold and are not required to register — they are admitted by one rule and rejected by the other.`,
      fix: "Drop the VAT requirement for this tier, or raise the revenue floor to a level where registration is mandatory.",
      patch: { vatReg: false }, patchLabel: "Drop VAT requirement",
    });
  }

  if (!s.taxReg) {
    add({
      id: "ELG-07", severity: "warning", field: "Compliance Requirements",
      title: "Tax registration is not required",
      detail: "Treasury disbursement and post-award audit both reference the tax file. Awarding without it leaves the programme unable to reconcile payments against the beneficiary's fiscal record.",
      fix: "Require tax registration unless the source agreement explicitly waives it.",
      patch: { taxReg: true }, patchLabel: "Require tax registration",
    });
  }

  if (maxEmployees > 0 && maxEmployees < 5 && maxFunding >= 100_000) {
    add({
      id: "ELG-08", severity: "warning", field: "Max. Employees vs. Maximum Funding",
      title: "Micro-enterprise headcount cap against a large award",
      detail: `Companies capped at ${maxEmployees} employees are asked to absorb up to ${jod(maxFunding)}. Delivery capacity, not funding, becomes the binding constraint.`,
      fix: "Raise the headcount cap, or split a micro tier with a smaller ceiling.",
      patch: { maxEmployees: "100" }, patchLabel: "Raise cap to 100",
    });
  }

  if (hasAny(text, YOUTH_KEYWORDS) && !s.youthOwned) {
    add({
      id: "ELG-09", severity: "warning", field: "Special Categories",
      title: "Objectives target youth but the youth flag is off",
      detail: "The programme text references youth outcomes, yet the eligibility layer carries no youth-ownership marker — so matching and reporting cannot segment on it later.",
      fix: "Turn on the Youth-Owned category so matching and impact reporting can use it.",
      patch: { youthOwned: true }, patchLabel: "Enable Youth-Owned",
    });
  }

  if (hasAny(text, WOMEN_KEYWORDS) && !s.womenOwned) {
    add({
      id: "ELG-10", severity: "warning", field: "Special Categories",
      title: "Objectives target women-owned businesses but the flag is off",
      detail: "The programme text references gender or women-owned businesses, but no women-owned marker is set, so no gender-disaggregated reporting is possible on this programme.",
      fix: "Turn on the Women-Owned category.",
      patch: { womenOwned: true }, patchLabel: "Enable Women-Owned",
    });
  }

  if (hasAny(text, STARTUP_KEYWORDS) && !s.startups) {
    add({
      id: "ELG-11", severity: "info", field: "Special Categories",
      title: "Objectives reference early-stage companies",
      detail: "The programme text mentions startups or incubation, but the startup flag is off, so newly registered companies are treated the same as mature firms.",
      fix: "Turn on Startups Eligible and align the age floor.",
      patch: { startups: true, minAge: "0" }, patchLabel: "Enable startups",
    });
  }

  if (hasAny(text, EXPORT_KEYWORDS) && !s.exportOnly) {
    add({
      id: "ELG-12", severity: "info", field: "Special Categories",
      title: "Objectives reference export markets",
      detail: "Export is mentioned in the programme text but is not enforced in eligibility. Leave it open if exporters are a target rather than a requirement.",
      fix: "Turn on Export Companies Only if export activity is a hard condition.",
      patch: { exportOnly: true }, patchLabel: "Restrict to exporters",
    });
  }

  if (minAge === 0 && !s.startups && !hasAny(text, STARTUP_KEYWORDS)) {
    add({
      id: "ELG-13", severity: "info", field: "Min. Company Age (Years)",
      title: "No trading-history floor set",
      detail: "Without a minimum age, companies registered days before the call can apply, and financial-history scoring in the evaluation step has no filings to score.",
      fix: "Set a minimum of 2 years so at least one full financial year is available.",
      patch: { minAge: "2" }, patchLabel: "Set 2 years",
    });
  }

  if (maxEmployees === 0) {
    add({
      id: "ELG-14", severity: "info", field: "Max. Employees",
      title: "No headcount ceiling set",
      detail: "Without a ceiling, large enterprises compete against SMEs on the same criteria and absorb awards intended for smaller firms.",
      fix: "Set a ceiling at the medium-enterprise band (100 employees) unless the call is open to large firms.",
      patch: { maxEmployees: "100" }, patchLabel: "Set 100 employees",
    });
  }

  if (minRevenue === 0 && maxFunding > 0 && !s.startups) {
    const floor = Math.max(10_000, Math.round(maxFunding / 1_000) * 1_000);
    add({
      id: "ELG-15", severity: "info", field: "Min. Annual Revenue (JOD)",
      title: "No revenue floor against a defined award ceiling",
      detail: `The per-company ceiling is ${jod(maxFunding)} with no turnover floor, so an award can exceed a company's entire annual revenue with no absorption test.`,
      fix: `Set a floor at ${jod(floor)} so no award exceeds the applicant's annual turnover.`,
      patch: { minRevenue: String(floor) }, patchLabel: `Set ${jod(floor)}`,
    });
  }

  if (s.industries.length === 0) {
    add({
      id: "ELG-16", severity: suggestedIndustries.length > 0 ? "warning" : "info",
      field: "Eligible Industries",
      title: suggestedIndustries.length > 0
        ? `Programme text points to ${suggestedIndustries.length} sector${suggestedIndustries.length === 1 ? "" : "s"} but none is selected`
        : "All industries are eligible",
      detail: suggestedIndustries.length > 0
        ? `Objectives and description reference ${suggestedIndustries.join(", ")}, yet no industry filter is set — every sector is admitted and the AI matching step has no sector signal to rank on.`
        : "No industry filter is set, so every sector is admitted. This is valid for horizontal programmes but removes sector weighting from AI matching.",
      fix: suggestedIndustries.length > 0
        ? `Select ${suggestedIndustries.join(", ")}.`
        : "Select target sectors if the call is sector-specific.",
      patch: suggestedIndustries.length > 0 ? { industries: suggestedIndustries } : undefined,
      patchLabel: suggestedIndustries.length > 0 ? "Apply suggested sectors" : undefined,
    });
  }

  if (s.governorates.length === TOTAL_GOVERNORATES) {
    add({
      id: "ELG-17", severity: "info", field: "Eligible Governorates",
      title: "All 12 governorates selected",
      detail: "Selecting every governorate is functionally identical to selecting none, but it stores 12 values that later filters must evaluate on each match run.",
      fix: "Clear the selection to mean all Jordan.",
      patch: { governorates: [] }, patchLabel: "Clear selection",
    });
  }

  if (s.governorates.length === 0) {
    add({
      id: "ELG-18", severity: "info", field: "Eligible Governorates",
      title: "No geographic targeting",
      detail: "All governorates are admitted. If the programme carries a regional-development mandate, the eligibility layer currently does not express it.",
      fix: "Select target governorates if regional balance is a programme objective.",
    });
  }

  if (s.companyStatus === "Profitable" && s.startups) {
    add({
      id: "ELG-21", severity: "error", field: "Company Status / Startups Eligible",
      title: "Profitability requirement excludes the startups this programme admits",
      detail: "Company status is restricted to profitable companies while the startup flag is on. Early-stage companies rarely report profit, so the two rules select disjoint populations.",
      fix: "Set company status to Active Only, or turn the startup flag off.",
      patch: { startups: false }, patchLabel: "Turn startups off",
    });
  }

  if (s.companyStatus === "Export-Ready" && !s.exportOnly && !hasAny(text, EXPORT_KEYWORDS)) {
    add({
      id: "ELG-22", severity: "info", field: "Company Status",
      title: "Export-ready status without an export objective",
      detail: "Company status filters for export-ready companies, but nothing in the programme text or the special categories frames this as an export programme.",
      fix: "Confirm the export filter is intended, or set company status to Active Only.",
    });
  }

  if (m.breadth < 5) {
    add({
      id: "ELG-19", severity: "warning", field: "Eligibility Funnel",
      title: `Breadth index of ${m.breadth}/100 across ${m.constraintsActive} active constraints`,
      detail: maxBeneficiaries > 0
        ? `The combined filters narrow the pool sharply while the programme targets ${maxBeneficiaries} beneficiaries. A funnel this tight risks closing under-subscribed.`
        : "The combined filters narrow the pool sharply. A funnel this tight risks closing under-subscribed.",
      fix: "Relax the least essential constraint — usually the revenue floor or the governorate list.",
    });
  } else if (m.breadth > 85 && maxBeneficiaries > 0 && maxBeneficiaries <= 25) {
    add({
      id: "ELG-20", severity: "info", field: "Eligibility Funnel",
      title: `Breadth index of ${m.breadth}/100 against ${maxBeneficiaries} beneficiaries`,
      detail: "Eligibility is close to fully open while the award count is small, so most of the screening load moves to the evaluation committee rather than the eligibility filter.",
      fix: "Tighten one structural constraint (sector, revenue floor or headcount) to reduce manual screening.",
    });
  }

  const errors = recommendations.filter(r => r.severity === "error").length;
  const warnings = recommendations.filter(r => r.severity === "warning").length;
  const score = Math.max(0, 100 - errors * 25 - warnings * 8);
  const verdict: EligibilityVerdict = errors > 0 ? "blocked" : warnings > 0 ? "review" : "pass";

  const order: Record<EligibilityIssueSeverity, number> = { error: 0, warning: 1, info: 2 };
  recommendations.sort((a, b) => order[a.severity] - order[b.severity]);

  return { metrics: m, recommendations, errors, warnings, score, verdict, checksRun: CHECK_COUNT, suggestedIndustries };
}

export function mergePatches(recommendations: EligibilityRecommendation[]): EligibilityPatch {
  return recommendations.reduce<EligibilityPatch>((acc, r) => r.patch ? { ...acc, ...r.patch } : acc, {});
}
