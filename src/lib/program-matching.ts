import type { Company } from "@/api";

export interface ReachCriteria {
  minAge: string;
  maxEmployees: string;
  minRevenue: string;
  industries: string[];
  governorates: string[];
  maxFunding: string;
  maxBudget: string;
  maxBeneficiaries: string;
}

export interface ReachFilter {
  label: string;
  applied: boolean;
  excluded: number;
}

export interface GovernorateShare {
  governorate: string;
  count: number;
  share: number;
}

export interface ProgramReach {
  evaluated: number;
  eligible: number;
  avgCriteriaMet: number;
  filters: ReachFilter[];
  byGovernorate: GovernorateShare[];
  avgFinancialIdentity: number | null;
  avgEsg: number | null;
  fundedCapacity: number | null;
  capacityLabel: "budget" | "beneficiaries" | null;
}

function num(value: string): number | null {
  if (!value?.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").trim().toLowerCase();
}

function companyAge(company: Company): number | null {
  if (!company.foundedYear) return null;
  return new Date().getFullYear() - company.foundedYear;
}

function matchesList(list: string[], value: string | null | undefined): boolean {
  if (list.length === 0) return true;
  const target = normalize(value);
  if (!target) return false;
  return list.some(item => {
    const candidate = normalize(item);
    return candidate === target || target.includes(candidate) || candidate.includes(target);
  });
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function estimateReach(companies: Company[], c: ReachCriteria): ProgramReach {
  const minAge = num(c.minAge);
  const maxEmployees = num(c.maxEmployees);
  const minRevenue = num(c.minRevenue);
  const maxFunding = num(c.maxFunding);
  const maxBudget = num(c.maxBudget);
  const maxBeneficiaries = num(c.maxBeneficiaries);

  const tests: Array<{ label: string; applied: boolean; passes: (company: Company) => boolean }> = [
    {
      label: "Minimum company age",
      applied: minAge != null,
      passes: company => {
        const age = companyAge(company);
        return age == null ? false : age >= (minAge ?? 0);
      },
    },
    {
      label: "Maximum employees",
      applied: maxEmployees != null,
      passes: company => (company.employeeCount ?? 0) <= (maxEmployees ?? Infinity),
    },
    {
      label: "Minimum annual revenue",
      applied: minRevenue != null,
      passes: company => (company.annualRevenue ?? 0) >= (minRevenue ?? 0),
    },
    {
      label: "Eligible sectors",
      applied: c.industries.length > 0,
      passes: company => matchesList(c.industries, company.industry ?? company.sector),
    },
    {
      label: "Eligible governorates",
      applied: c.governorates.length > 0,
      passes: company => matchesList(c.governorates, company.governorate),
    },
  ];

  const activeTests = tests.filter(test => test.applied);
  const eligible: Company[] = [];
  let metSum = 0;

  companies.forEach(company => {
    const met = activeTests.filter(test => test.passes(company)).length;
    metSum += activeTests.length === 0 ? 100 : (met / activeTests.length) * 100;
    if (met === activeTests.length) eligible.push(company);
  });

  const governorateCounts = new Map<string, number>();
  eligible.forEach(company => {
    const key = company.governorate?.trim() || "Unspecified";
    governorateCounts.set(key, (governorateCounts.get(key) ?? 0) + 1);
  });

  const byGovernorate: GovernorateShare[] = [...governorateCounts.entries()]
    .map(([governorate, count]) => ({
      governorate,
      count,
      share: eligible.length === 0 ? 0 : Math.round((count / eligible.length) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  let fundedCapacity: number | null = null;
  let capacityLabel: ProgramReach["capacityLabel"] = null;
  if (maxBudget != null && maxFunding != null) {
    fundedCapacity = Math.floor(maxBudget / maxFunding);
    capacityLabel = "budget";
  } else if (maxBeneficiaries != null) {
    fundedCapacity = maxBeneficiaries;
    capacityLabel = "beneficiaries";
  }

  return {
    evaluated: companies.length,
    eligible: eligible.length,
    avgCriteriaMet: companies.length === 0 ? 0 : Math.round(metSum / companies.length),
    filters: tests.map(test => ({
      label: test.label,
      applied: test.applied,
      excluded: test.applied ? companies.filter(company => !test.passes(company)).length : 0,
    })),
    byGovernorate,
    avgFinancialIdentity: average(
      eligible.map(company => company.financialIdentityScore).filter((v): v is number => v != null && v > 0)),
    avgEsg: average(
      eligible.map(company => company.esgScore).filter((v): v is number => v != null && v > 0)),
    fundedCapacity,
    capacityLabel,
  };
}

export interface ReadinessCheck {
  label: string;
  ok: boolean;
  blocking: boolean;
  step: number;
}

export interface ReadinessResult {
  checks: ReadinessCheck[];
  passed: number;
  score: number;
  blockingIssues: ReadinessCheck[];
  reviewIssues: ReadinessCheck[];
}

export interface ReadinessInput {
  name: string;
  organization: string;
  fundingType: string;
  category: string;
  description: string;
  maxBudget: string;
  minFunding: string;
  maxFunding: string;
  openDate: string;
  closeDate: string;
  documentsSelected: number;
  requiredDocuments: number;
  weightTotal: number;
  matchFields: number;
  industries: number;
  governorates: number;
}

export function evaluateReadiness(s: ReadinessInput): ReadinessResult {
  const checks: ReadinessCheck[] = [
    { label: "Programme name provided", ok: s.name.trim().length > 0, blocking: true, step: 0 },
    { label: "Sponsoring organization set", ok: s.organization.trim().length > 0, blocking: true, step: 0 },
    { label: "Funding type selected", ok: s.fundingType.trim().length > 0, blocking: true, step: 0 },
    { label: "Programme description written", ok: s.description.trim().length >= 40, blocking: false, step: 0 },
    { label: "Total budget defined", ok: Number(s.maxBudget) > 0, blocking: true, step: 1 },
    {
      label: "Funding range defined",
      ok: Number(s.minFunding) > 0 && Number(s.maxFunding) >= Number(s.minFunding),
      blocking: true,
      step: 1,
    },
    {
      label: "Application window set",
      ok: !!s.openDate && !!s.closeDate && s.closeDate > s.openDate,
      blocking: true,
      step: 0,
    },
    { label: "Eligible sectors or governorates chosen", ok: s.industries > 0 || s.governorates > 0, blocking: false, step: 2 },
    { label: "Documents configured", ok: s.documentsSelected > 0, blocking: true, step: 3 },
    { label: "At least one required document", ok: s.requiredDocuments > 0, blocking: false, step: 3 },
    { label: "Evaluation weights total 100%", ok: s.weightTotal === 100, blocking: true, step: 4 },
    { label: "AI matching fields selected", ok: s.matchFields > 0, blocking: false, step: 5 },
  ];

  const passed = checks.filter(check => check.ok).length;
  const blockingIssues = checks.filter(check => !check.ok && check.blocking);
  const reviewIssues = checks.filter(check => !check.ok && !check.blocking);

  return {
    checks,
    passed,
    score: Math.round((passed / checks.length) * 100),
    blockingIssues,
    reviewIssues,
  };
}
