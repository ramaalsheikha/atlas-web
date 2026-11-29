export interface DocumentRule {
  id: string;
  required: boolean;
  reason: string;
}

export interface DocumentSuggestionInput {
  fundingType: string;
  category: string;
  companyStatus: string;
  maxFunding: string;
  repayment: boolean;
  companyReg: boolean;
  taxReg: boolean;
  vatReg: boolean;
  minRevenue: string;
  startups: boolean;
}

function amount(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function suggestDocuments(s: DocumentSuggestionInput): DocumentRule[] {
  const rules: DocumentRule[] = [
    { id: "id", required: true, reason: "Owner identity is verified against the company profile on every application." },
  ];

  if (s.companyReg) {
    rules.push({ id: "cr", required: true, reason: "Commercial registration is a published eligibility requirement." });
  }
  if (s.taxReg) {
    rules.push({ id: "tax", required: true, reason: "Tax registration is a published eligibility requirement." });
  }
  if (s.vatReg) {
    rules.push({ id: "vat", required: true, reason: "VAT registration is a published eligibility requirement." });
  }

  const maxPerCompany = amount(s.maxFunding);
  const revenueFloor = amount(s.minRevenue);
  const isLoan = s.fundingType === "Loan" || s.repayment;

  if (isLoan) {
    rules.push({ id: "fs", required: true, reason: "Repayable funding needs audited financials to assess capacity." });
    rules.push({ id: "bs", required: true, reason: "Bank statements evidence the cash flow behind repayment." });
    rules.push({ id: "ss", required: true, reason: "Social security registration confirms declared headcount." });
  } else if (revenueFloor > 0 || maxPerCompany >= 50_000) {
    rules.push({ id: "fs", required: true, reason: "A revenue threshold or a large ticket needs financial statements to verify." });
    rules.push({ id: "bs", required: false, reason: "Bank statements corroborate the financial statements." });
  } else {
    rules.push({ id: "fs", required: false, reason: "Financial statements strengthen the file even when not mandatory." });
  }

  if (s.fundingType === "Grant" || s.category === "Innovation & Tech" || s.startups) {
    rules.push({ id: "bp", required: true, reason: "Non-repayable and early-stage funding is assessed on the business plan." });
  } else {
    rules.push({ id: "bp", required: false, reason: "A business plan helps evaluators score growth potential." });
  }

  if (maxPerCompany >= 100_000) {
    rules.push({ id: "feas", required: true, reason: "Tickets at or above JOD 100,000 warrant a feasibility study." });
    rules.push({ id: "quot", required: false, reason: "Supplier quotations substantiate large capital requests." });
  }

  if (s.category === "Green Economy") {
    rules.push({ id: "esg", required: true, reason: "Green programmes are scored on the ESG questionnaire." });
  } else {
    rules.push({ id: "esg", required: false, reason: "The ESG questionnaire feeds the ESG rating used in evaluation." });
  }

  if (s.category === "Innovation & Tech" || s.startups) {
    rules.push({ id: "pd", required: false, reason: "Pitch decks are common evidence for innovation and startup windows." });
  }

  if (s.fundingType === "Grant" || s.category === "Social Enterprise") {
    rules.push({ id: "proj", required: true, reason: "Grants are disbursed against a defined project proposal." });
  }

  const incorporated = /llc|partnership|company|psc|plc/i.test(s.companyStatus);
  if (incorporated) {
    rules.push({ id: "aoa", required: false, reason: "Incorporated applicants can evidence ownership with the articles of association." });
  }

  const deduped = new Map<string, DocumentRule>();
  rules.forEach(rule => {
    const existing = deduped.get(rule.id);
    if (!existing || (rule.required && !existing.required)) deduped.set(rule.id, rule);
  });

  return [...deduped.values()];
}
