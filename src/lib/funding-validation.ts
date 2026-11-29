export type FundingIssueSeverity = "error" | "warning" | "info";

export interface FundingIssue {
  id: string;
  severity: FundingIssueSeverity;
  field: string;
  title: string;
  detail: string;
  fix: string;
}

export interface FundingMetrics {
  budget: number;
  minFunding: number;
  maxFunding: number;
  declaredBeneficiaries: number;
  impliedBeneficiaries: number;
  effectiveBeneficiaries: number;
  committedCeiling: number;
  residual: number;
  utilisation: number;
  averageGrant: number;
  spreadRatio: number;
  concentration: number;
}

export type FundingVerdict = "blocked" | "review" | "pass";

export interface FundingValidationResult {
  metrics: FundingMetrics;
  issues: FundingIssue[];
  errors: number;
  warnings: number;
  score: number;
  verdict: FundingVerdict;
  checksRun: number;
}

export interface FundingInput {
  maxBudget: string;
  minFunding: string;
  maxFunding: string;
  maxBeneficiaries: string;
  fundingSource: string;
  disbursement: string;
  repayment: boolean;
  matchingContrib: boolean;
  graceMonths: string;
  interestRate: string;
}

const GRANT_SOURCES = ["International Grant", "Donor Contribution"];
const LENDING_SOURCES = ["Bank Lending Window"];

const CHECK_COUNT = 24;

const jod = (v: number) => `JOD ${Math.round(v).toLocaleString("en-US")}`;
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

function num(v: string): number {
  const n = Number(String(v).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
}

function computeMetrics(s: FundingInput): FundingMetrics {
  const budget = num(s.maxBudget);
  const minFunding = num(s.minFunding);
  const maxFunding = num(s.maxFunding);
  const declaredBeneficiaries = num(s.maxBeneficiaries);
  const impliedBeneficiaries = budget > 0 && maxFunding > 0 ? Math.floor(budget / maxFunding) : 0;
  const effectiveBeneficiaries = declaredBeneficiaries > 0 ? declaredBeneficiaries : impliedBeneficiaries;
  const committedCeiling = maxFunding * effectiveBeneficiaries;
  const residual = budget - committedCeiling;
  const utilisation = budget > 0 ? committedCeiling / budget : 0;
  const averageGrant = effectiveBeneficiaries > 0 ? budget / effectiveBeneficiaries : 0;
  const spreadRatio = minFunding > 0 && maxFunding > 0 ? maxFunding / minFunding : 0;
  const concentration = budget > 0 && maxFunding > 0 ? maxFunding / budget : 0;

  return {
    budget, minFunding, maxFunding,
    declaredBeneficiaries, impliedBeneficiaries, effectiveBeneficiaries,
    committedCeiling, residual, utilisation, averageGrant, spreadRatio, concentration,
  };
}

export function validateFunding(s: FundingInput): FundingValidationResult {
  const m = computeMetrics(s);
  const issues: FundingIssue[] = [];
  const add = (i: FundingIssue) => issues.push(i);

  if (m.budget <= 0) {
    add({
      id: "FND-01", severity: "error", field: "Total Program Budget",
      title: "Total programme budget is missing",
      detail: "Budget is a required input for every downstream calculation: implied beneficiaries, committed ceiling and utilisation cannot be derived without it.",
      fix: "Enter the approved envelope for this programme in JOD.",
    });
  } else if (m.budget < 50_000) {
    add({
      id: "FND-02", severity: "warning", field: "Total Program Budget",
      title: `Budget of ${jod(m.budget)} is below the practical programme floor`,
      detail: "Programmes under JOD 50,000 rarely carry the fixed cost of a full evaluation, committee and disbursement cycle.",
      fix: "Consolidate with another window or run this as a single direct award.",
    });
  }

  if (m.maxFunding <= 0) {
    add({
      id: "FND-03", severity: "error", field: "Maximum Funding per Company",
      title: "Maximum funding per company is missing",
      detail: "Without a per-company ceiling the programme has no upper bound on a single award and beneficiary count cannot be implied.",
      fix: "Set the maximum award a single company may receive.",
    });
  }

  if (m.minFunding < 0 || m.maxFunding < 0 || m.budget < 0 || m.declaredBeneficiaries < 0) {
    add({
      id: "FND-04", severity: "error", field: "Funding Structure",
      title: "Negative values detected",
      detail: "Budget, funding bands and beneficiary counts must be non-negative.",
      fix: "Correct the negative field before continuing.",
    });
  }

  if (m.minFunding > 0 && m.maxFunding > 0 && m.minFunding > m.maxFunding) {
    add({
      id: "FND-05", severity: "error", field: "Minimum / Maximum Funding",
      title: "Minimum funding exceeds maximum funding",
      detail: `Minimum ${jod(m.minFunding)} > maximum ${jod(m.maxFunding)}. No award amount can satisfy both bounds, so every application would fail validation at award stage.`,
      fix: `Lower the minimum below ${jod(m.maxFunding)} or raise the maximum above ${jod(m.minFunding)}.`,
    });
  }

  if (m.budget > 0 && m.maxFunding > m.budget) {
    add({
      id: "FND-06", severity: "error", field: "Maximum Funding per Company",
      title: "Per-company ceiling exceeds the total budget",
      detail: `Maximum ${jod(m.maxFunding)} > total budget ${jod(m.budget)}. A single award could consume more than the entire envelope.`,
      fix: `Cap the per-company maximum at or below ${jod(m.budget)}.`,
    });
  }

  if (m.budget > 0 && m.declaredBeneficiaries > 0 && m.maxFunding > 0 && m.committedCeiling > m.budget) {
    add({
      id: "FND-07", severity: "error", field: "Maximum Beneficiaries",
      title: "Committed ceiling over-commits the budget",
      detail: `${m.declaredBeneficiaries} beneficiaries × ${jod(m.maxFunding)} = ${jod(m.committedCeiling)}, which is ${jod(Math.abs(m.residual))} above the ${jod(m.budget)} budget (${pct(m.utilisation)} of envelope).`,
      fix: `Reduce beneficiaries to ${m.impliedBeneficiaries} or lower the maximum award to ${jod(Math.floor(m.budget / m.declaredBeneficiaries))}.`,
    });
  }

  if (m.budget > 0 && m.declaredBeneficiaries > 0 && m.minFunding > 0 && m.minFunding * m.declaredBeneficiaries > m.budget) {
    add({
      id: "FND-08", severity: "error", field: "Minimum Funding per Company",
      title: "Minimum award cannot fund the declared beneficiary count",
      detail: `${m.declaredBeneficiaries} × minimum ${jod(m.minFunding)} = ${jod(m.minFunding * m.declaredBeneficiaries)}, above the ${jod(m.budget)} budget. Even the smallest permitted award set is unaffordable.`,
      fix: `Set beneficiaries at or below ${Math.floor(m.budget / m.minFunding)}, or lower the minimum award.`,
    });
  }

  if (m.budget > 0 && m.maxFunding > 0 && m.declaredBeneficiaries === 0) {
    add({
      id: "FND-09", severity: "info", field: "Maximum Beneficiaries",
      title: "Beneficiary cap not declared",
      detail: `Budget ${jod(m.budget)} ÷ maximum ${jod(m.maxFunding)} implies a worst-case reach of ${m.impliedBeneficiaries} companies.`,
      fix: `Set maximum beneficiaries to ${m.impliedBeneficiaries} to make the ceiling explicit for the evaluation committee.`,
    });
  }

  if (m.budget > 0 && m.declaredBeneficiaries > 0 && m.utilisation > 0 && m.utilisation < 0.6) {
    add({
      id: "FND-10", severity: "warning", field: "Funding Structure",
      title: `Budget utilisation of ${pct(m.utilisation)} leaves a large residual`,
      detail: `Committed ceiling ${jod(m.committedCeiling)} against ${jod(m.budget)} budget leaves ${jod(m.residual)} unallocated even if every beneficiary receives the maximum award.`,
      fix: `Raise beneficiaries to ${m.impliedBeneficiaries} or reallocate the residual to a second window.`,
    });
  }

  if (m.spreadRatio > 25) {
    add({
      id: "FND-11", severity: "warning", field: "Minimum / Maximum Funding",
      title: `Award band spread is ${m.spreadRatio.toFixed(1)}×`,
      detail: `Range ${jod(m.minFunding)} – ${jod(m.maxFunding)}. Bands wider than 25× mix company sizes that cannot be scored against the same evaluation criteria.`,
      fix: "Split into two tiers, or narrow the band and raise the minimum.",
    });
  }

  if (m.maxFunding > 0 && m.minFunding === 0) {
    add({
      id: "FND-12", severity: "warning", field: "Minimum Funding per Company",
      title: "No minimum award floor set",
      detail: "Without a floor, awards can fall to token amounts while still consuming a full evaluation, contracting and monitoring cycle.",
      fix: `Set a minimum around ${jod(Math.max(5_000, m.maxFunding * 0.05))} (5% of the ceiling).`,
    });
  }

  if (m.concentration > 0.33 && m.budget > 0) {
    add({
      id: "FND-13", severity: "warning", field: "Maximum Funding per Company",
      title: "Concentration risk on a single award",
      detail: `Maximum award is ${pct(m.concentration)} of the total budget, so fewer than 3 companies can be funded at the ceiling.`,
      fix: `Cap the maximum at ${jod(m.budget / 3)} to guarantee at least 3 beneficiaries.`,
    });
  }

  if (!s.fundingSource) {
    add({
      id: "FND-14", severity: "error", field: "Funding Source",
      title: "Funding source not selected",
      detail: "Source determines repayment legality, reporting obligations and audit trail for the programme.",
      fix: "Select the source that carries this envelope.",
    });
  }

  if (!s.disbursement) {
    add({
      id: "FND-15", severity: "error", field: "Disbursement Method",
      title: "Disbursement method not selected",
      detail: "Disbursement drives the workflow stages, milestone documents and treasury schedule generated in later steps.",
      fix: "Select how funds are released to beneficiaries.",
    });
  }

  if (s.disbursement === "Single Payment" && m.maxFunding >= 250_000) {
    add({
      id: "FND-16", severity: "warning", field: "Disbursement Method",
      title: "Single payment on a large award",
      detail: `Awards up to ${jod(m.maxFunding)} released in one payment carry no performance leverage after transfer.`,
      fix: "Switch to milestone-based disbursement for awards at this size.",
    });
  }

  if (s.disbursement === "Milestone-Based" && m.maxFunding > 0 && m.maxFunding < 25_000) {
    add({
      id: "FND-17", severity: "warning", field: "Disbursement Method",
      title: "Milestone disbursement on a small award",
      detail: `Milestone verification cost is disproportionate for awards capped at ${jod(m.maxFunding)}.`,
      fix: "Use a single payment or two tranches for awards under JOD 25,000.",
    });
  }

  if (s.repayment && GRANT_SOURCES.includes(s.fundingSource)) {
    add({
      id: "FND-18", severity: "error", field: "Funding Source / Repayment",
      title: "Repayment required on a non-repayable source",
      detail: `"${s.fundingSource}" funds are disbursed as grants. Requiring repayment creates a revenue stream the source agreement does not permit.`,
      fix: "Turn repayment off, or change the funding source to a lending or development window.",
    });
  }

  if (!s.repayment && LENDING_SOURCES.includes(s.fundingSource)) {
    add({
      id: "FND-19", severity: "error", field: "Funding Source / Repayment",
      title: "Lending window with no repayment terms",
      detail: `"${s.fundingSource}" carries a return obligation to the lender, but repayment is switched off so no schedule, grace period or rate is captured.`,
      fix: "Enable repayment and set grace period and rate, or change the source.",
    });
  }

  if (s.repayment) {
    const grace = num(s.graceMonths);
    const rate = num(s.interestRate);

    if (grace <= 0) {
      add({
        id: "FND-20", severity: "warning", field: "Grace Period",
        title: "Repayment starts with no grace period",
        detail: "Beneficiaries begin repaying before the funded activity produces cash flow, which raises early default risk.",
        fix: "Set a grace period of 6–12 months aligned to the disbursement schedule.",
      });
    } else if (grace > 24) {
      add({
        id: "FND-21", severity: "warning", field: "Grace Period",
        title: `Grace period of ${grace} months is unusually long`,
        detail: "Grace beyond 24 months pushes first recovery outside the typical programme monitoring window.",
        fix: "Cap grace at 24 months or extend the monitoring period to match.",
      });
    }

    if (rate > 12) {
      add({
        id: "FND-22", severity: "warning", field: "Interest / Profit Rate",
        title: `Rate of ${rate}% is above the concessional band`,
        detail: "Public SME windows in Jordan typically price between 0% and 9%. A rate above 12% removes the concessional advantage over commercial lending.",
        fix: "Reduce the rate into the 0–9% band or document the justification.",
      });
    } else if (rate === 0) {
      add({
        id: "FND-23", severity: "info", field: "Interest / Profit Rate",
        title: "Zero-rate repayment",
        detail: "Repayment is required at 0%, so the instrument behaves as a repayable advance rather than a loan.",
        fix: "Confirm this is intentional before publishing.",
      });
    }

    if (s.matchingContrib && rate > 8) {
      add({
        id: "FND-24", severity: "info", field: "Repayment & Terms",
        title: "Combined burden on beneficiaries",
        detail: `Matching contribution plus ${rate}% repayment shifts a large share of project cost onto the company and narrows the eligible pool.`,
        fix: "Model expected applicant volume before publishing, or relax one of the two conditions.",
      });
    }
  }

  const errors = issues.filter(i => i.severity === "error").length;
  const warnings = issues.filter(i => i.severity === "warning").length;
  const score = Math.max(0, 100 - errors * 25 - warnings * 8);
  const verdict: FundingVerdict = errors > 0 ? "blocked" : warnings > 0 ? "review" : "pass";

  const order: Record<FundingIssueSeverity, number> = { error: 0, warning: 1, info: 2 };
  issues.sort((a, b) => order[a.severity] - order[b.severity]);

  return { metrics: m, issues, errors, warnings, score, verdict, checksRun: CHECK_COUNT };
}

export const SAMPLE_FUNDING: FundingInput = {
  maxBudget: "5000000",
  minFunding: "10000",
  maxFunding: "250000",
  maxBeneficiaries: "40",
  fundingSource: "International Grant",
  disbursement: "Single Payment",
  repayment: true,
  matchingContrib: true,
  graceMonths: "0",
  interestRate: "14",
};
