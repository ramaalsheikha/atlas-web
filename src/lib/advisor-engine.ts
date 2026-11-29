import type {
  CarbonAccounting,
  Company,
  CompanySummary,
  Document,
  EsgAssessment,
  FinancialDataSlot,
  FinancialDataStatus,
  FinancialIdentity,
  MatchedOpportunity,
  ReadinessCategoryKey,
} from "@/api";
import type { TranslationKey } from "@/lib/i18n";

export type InsightType = "opportunity" | "risk" | "action" | "achievement";
export type InsightPriority = "critical" | "high" | "medium" | "low";

export type Vars = Record<string, string | number>;

export interface Phrase {
  key: TranslationKey;
  vars?: Vars;
}

export interface InsightSource {
  docType: string;
  documentId?: number | null;
  period?: string | null;
  estimated?: boolean;
}

export interface Insight {
  id: string;
  type: InsightType;
  priority: InsightPriority;
  title: Phrase;
  detail: Phrase;
  impact: Phrase;
  evidence: Phrase[];
  sources: InsightSource[];
  confidence: number;
  actionLabel?: TranslationKey;
  actionHref?: string;
}

export interface AdvisorInput {
  companyId?: number;
  company?: Company;
  summary?: CompanySummary;
  financialIdentity?: FinancialIdentity;
  financialData?: FinancialDataStatus;
  esg?: EsgAssessment;
  carbon?: CarbonAccounting;
  documents?: Document[];
  matches?: MatchedOpportunity[];
}

const CONFIDENCE = {
  observed: 100,
  confirmed: 95,
  platform: 90,
  estimated: 75,
} as const;

const DEBT_RATIO_LIMIT = 0.6;
const DEBT_RATIO_SEVERE = 0.75;
const CURRENT_RATIO_FLOOR = 1;
const ESG_STRONG_SCORE = 65;
const CREDIT_SCORE_TARGET = 65;
const EXPIRY_WARNING_DAYS = 60;
const MAX_MATCH_INSIGHTS = 2;

const PRIORITY_ORDER: Record<InsightPriority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export const FINANCIAL_SLOTS: {
  key: keyof Omit<FinancialDataStatus, "complete" | "periodMismatch">;
  labelKey: TranslationKey;
  requiredDocType: string;
  required: boolean;
}[] = [
  { key: "revenue", labelKey: "fd_slot_revenue", requiredDocType: "income_statement", required: true },
  { key: "netProfit", labelKey: "fd_slot_net_profit", requiredDocType: "income_statement", required: true },
  { key: "totalAssets", labelKey: "fd_slot_total_assets", requiredDocType: "balance_sheet", required: true },
  { key: "totalLiabilities", labelKey: "fd_slot_total_liabilities", requiredDocType: "balance_sheet", required: true },
  { key: "cashFlow", labelKey: "fd_slot_cash_flow", requiredDocType: "cash_flow_statement", required: true },
  { key: "currentAssets", labelKey: "fd_slot_current_assets", requiredDocType: "balance_sheet", required: false },
  { key: "currentLiabilities", labelKey: "fd_slot_current_liabilities", requiredDocType: "balance_sheet", required: false },
];

export const SOURCE_LABEL_KEYS: Record<string, TranslationKey> = {
  income_statement: "pg_doc_ext_type_income_statement",
  balance_sheet: "pg_doc_ext_type_balance_sheet",
  cash_flow_statement: "pg_doc_ext_type_cash_flow_statement",
  bank_statement: "pg_doc_ext_type_bank_statement",
};

export const DOC_TYPE_LABEL_KEYS: Record<string, TranslationKey> = {
  financial_statement: "sme_doc_financial_statement",
  bank_statement: "sme_doc_bank_statement",
  tax_return: "sme_doc_tax",
  incorporation: "sme_doc_cr",
  municipality_license: "sme_doc_license",
  social_security_report: "sme_doc_social",
  electricity_bill: "sme_doc_electricity",
  water_bill: "sme_doc_water",
  payroll_summary: "sme_doc_payroll",
  fuel_invoice: "sme_doc_fuel",
  waste_report: "sme_doc_waste",
  id_document: "sme_doc_id",
  other: "adv_doc_other",
};

const READINESS_ACTION_HREF: Record<ReadinessCategoryKey, string> = {
  financial: "/sme/kyb",
  documentation: "/sme/kyb",
  business: "/sme/owner-profile",
  credit: "/sme/kyb",
  esg: "/sme/kyb",
  compliance: "/sme/kyb",
};

const READINESS_CATEGORY_LABELS: Record<ReadinessCategoryKey, TranslationKey> = {
  financial: "sme_cat_financial",
  documentation: "sme_cat_documentation",
  business: "sme_cat_business",
  credit: "sme_cat_credit",
  esg: "sme_cat_esg",
  compliance: "sme_cat_compliance",
};

const CHECK_LABEL_KEYS: Record<string, TranslationKey> = {
  financial_identity_generated: "sme_check_financial_identity_generated",
  audited_statements_verified: "sme_check_audited_statements_verified",
  positive_net_profit: "sme_check_positive_net_profit",
  documents_uploaded: "sme_check_documents_uploaded",
  documents_verified: "sme_check_documents_verified",
  account_verified: "sme_check_account_verified",
  operating_two_years: "sme_check_operating_two_years",
  ten_or_more_employees: "sme_check_ten_or_more_employees",
  credit_score_65_plus: "sme_check_credit_score_65_plus",
  debt_ratio_below_60pct: "sme_check_debt_ratio_below_60pct",
  composite_risk_low: "sme_check_composite_risk_low",
  esg_assessment_completed: "sme_check_esg_assessment_completed",
  esg_rating_a_or_better: "sme_check_esg_rating_a_or_better",
  tax_compliance_90_plus: "sme_check_tax_compliance_90_plus",
  social_security_compliant: "sme_check_social_security_compliant",
};

const RISK_TRIGGER_LABEL_KEYS: Record<string, TranslationKey> = {
  tax_delinquency_blocks_tier1_lending: "sme_risk_trigger_tax_delinquency_blocks_tier1_lending",
  expired_municipality_license: "sme_risk_trigger_expired_municipality_license",
};

export function checkLabelKey(key: string): TranslationKey | undefined {
  return CHECK_LABEL_KEYS[key];
}

export function riskTriggerLabelKey(key: string): TranslationKey | undefined {
  return RISK_TRIGGER_LABEL_KEYS[key];
}

export function sourceLabelKey(docType: string): TranslationKey | undefined {
  return SOURCE_LABEL_KEYS[docType] ?? DOC_TYPE_LABEL_KEYS[docType];
}

function slotSource(slot: FinancialDataSlot | undefined): InsightSource | null {
  if (!slot || slot.value == null || !slot.source) return null;
  return {
    docType: slot.source,
    documentId: slot.documentId,
    period: slot.period,
    estimated: slot.estimated,
  };
}

function dedupeSources(sources: (InsightSource | null)[]): InsightSource[] {
  const seen = new Set<string>();
  const result: InsightSource[] = [];
  for (const source of sources) {
    if (!source) continue;
    const id = `${source.docType}:${source.documentId ?? ""}:${source.period ?? ""}`;
    if (seen.has(id)) continue;
    seen.add(id);
    result.push(source);
  }
  return result;
}

function confidenceForSources(sources: InsightSource[], fallback: number): number {
  if (sources.length === 0) return fallback;
  return sources.some(source => source.estimated) ? CONFIDENCE.estimated : CONFIDENCE.confirmed;
}

function daysUntil(iso: string, now: number): number {
  return Math.floor((new Date(iso).getTime() - now) / 86_400_000);
}

function money(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

function ratio(value: number): string {
  return value.toFixed(2);
}

function pct(value: number): string {
  return Math.round(value).toString();
}

function documentLabel(docType: string): Phrase {
  const key = DOC_TYPE_LABEL_KEYS[docType];
  return key ? { key } : { key: "adv_doc_other" };
}

function missingFinancialInsight(financialData: FinancialDataStatus, companyId?: number): Insight | null {
  const missing = FINANCIAL_SLOTS.filter(slot => slot.required && financialData[slot.key].value == null);
  if (missing.length === 0) return null;

  const present = FINANCIAL_SLOTS
    .map(slot => slotSource(financialData[slot.key]))
    .filter((source): source is InsightSource => source !== null);

  const noneAtAll = present.length === 0;

  return {
    id: "financial_data_incomplete",
    type: "action",
    priority: noneAtAll ? "critical" : "high",
    title: { key: "adv_fin_missing_title" },
    detail: {
      key: noneAtAll ? "adv_fin_missing_detail_none" : "adv_fin_missing_detail_partial",
      vars: { missing: missing.length, total: FINANCIAL_SLOTS.filter(s => s.required).length },
    },
    impact: { key: "adv_fin_missing_impact" },
    evidence: [
      ...missing.map(slot => ({
        key: "adv_fin_missing_ev_slot" as TranslationKey,
        vars: { slot: `{{${slot.labelKey}}}`, doc: `{{${sourceLabelKey(slot.requiredDocType) ?? "adv_doc_other"}}}` },
      })),
      ...(present.length > 0
        ? [{ key: "adv_fin_missing_ev_present" as TranslationKey, vars: { count: present.length } }]
        : []),
    ],
    sources: dedupeSources(present),
    confidence: CONFIDENCE.observed,
    actionLabel: "sme_action_upload_documents",
    actionHref: companyId != null ? "/sme/kyb" : undefined,
  };
}

function periodMismatchInsight(financialData: FinancialDataStatus): Insight | null {
  if (financialData.periodMismatch.length === 0) return null;
  return {
    id: "financial_period_mismatch",
    type: "risk",
    priority: "high",
    title: { key: "adv_period_mismatch_title" },
    detail: { key: "adv_period_mismatch_detail", vars: { periods: financialData.periodMismatch.join(", ") } },
    impact: { key: "adv_period_mismatch_impact" },
    evidence: financialData.periodMismatch.map(entry => ({
      key: "adv_period_mismatch_ev" as TranslationKey,
      vars: { entry },
    })),
    sources: dedupeSources(FINANCIAL_SLOTS.map(slot => slotSource(financialData[slot.key]))),
    confidence: CONFIDENCE.observed,
    actionLabel: "sme_action_upload_documents",
    actionHref: "/sme/kyb",
  };
}

function estimatedValueInsight(financialData: FinancialDataStatus): Insight | null {
  const estimated = FINANCIAL_SLOTS.filter(slot => {
    const value = financialData[slot.key];
    return value.value != null && value.estimated;
  });
  if (estimated.length === 0) return null;

  const sources = dedupeSources(estimated.map(slot => slotSource(financialData[slot.key])));

  return {
    id: "financial_values_estimated",
    type: "risk",
    priority: "medium",
    title: { key: "adv_estimated_title" },
    detail: { key: "adv_estimated_detail", vars: { count: estimated.length } },
    impact: { key: "adv_estimated_impact" },
    evidence: estimated.map(slot => ({
      key: "adv_estimated_ev" as TranslationKey,
      vars: {
        slot: `{{${slot.labelKey}}}`,
        doc: `{{${sourceLabelKey(financialData[slot.key].source ?? "other") ?? "adv_doc_other"}}}`,
      },
    })),
    sources,
    confidence: CONFIDENCE.estimated,
    actionLabel: "sme_action_upload_documents",
    actionHref: "/sme/kyb",
  };
}

function readyToGenerateInsight(
  financialData: FinancialDataStatus,
  financialIdentity: FinancialIdentity | undefined,
  companyId?: number,
): Insight | null {
  if (!financialData.complete || financialIdentity) return null;
  const sources = dedupeSources(FINANCIAL_SLOTS.map(slot => slotSource(financialData[slot.key])));
  return {
    id: "financial_identity_ready",
    type: "opportunity",
    priority: "high",
    title: { key: "adv_generate_title" },
    detail: { key: "adv_generate_detail", vars: { count: sources.length } },
    impact: { key: "adv_generate_impact" },
    evidence: [
      { key: "adv_generate_ev_complete" },
      { key: "adv_generate_ev_sources", vars: { count: sources.length } },
    ],
    sources,
    confidence: confidenceForSources(sources, CONFIDENCE.confirmed),
    actionLabel: "sme_action_view_financial_profile",
    actionHref: companyId != null ? `/companies/${companyId}` : undefined,
  };
}

function documentStateInsights(documents: Document[], now: number): Insight[] {
  const insights: Insight[] = [];

  const rejected = documents.filter(doc => doc.status === "rejected");
  if (rejected.length > 0) {
    insights.push({
      id: "documents_rejected",
      type: "risk",
      priority: "critical",
      title: { key: "adv_docs_rejected_title" },
      detail: { key: "adv_docs_rejected_detail", vars: { count: rejected.length } },
      impact: { key: "adv_docs_rejected_impact" },
      evidence: rejected.slice(0, 4).map(doc => ({
        key: "adv_docs_named_ev" as TranslationKey,
        vars: { name: doc.name, type: `{{${DOC_TYPE_LABEL_KEYS[doc.type] ?? "adv_doc_other"}}}` },
      })),
      sources: rejected.map(doc => ({ docType: doc.type, documentId: doc.id })),
      confidence: CONFIDENCE.observed,
      actionLabel: "sme_action_upload_documents",
      actionHref: "/sme/kyb",
    });
  }

  const failed = documents.filter(doc => doc.extractionStatus === "failed");
  if (failed.length > 0) {
    insights.push({
      id: "extraction_failed",
      type: "risk",
      priority: "high",
      title: { key: "adv_extract_failed_title" },
      detail: { key: "adv_extract_failed_detail", vars: { count: failed.length } },
      impact: { key: "adv_extract_failed_impact" },
      evidence: failed.slice(0, 4).map(doc => ({
        key: "adv_docs_named_ev" as TranslationKey,
        vars: { name: doc.name, type: `{{${DOC_TYPE_LABEL_KEYS[doc.type] ?? "adv_doc_other"}}}` },
      })),
      sources: failed.map(doc => ({ docType: doc.type, documentId: doc.id })),
      confidence: CONFIDENCE.observed,
      actionLabel: "sme_action_upload_documents",
      actionHref: "/sme/kyb",
    });
  }

  const unconfirmed = documents.filter(doc => doc.extractionStatus === "pending_review");
  if (unconfirmed.length > 0) {
    insights.push({
      id: "extraction_pending_review",
      type: "action",
      priority: "high",
      title: { key: "adv_extract_review_title" },
      detail: { key: "adv_extract_review_detail", vars: { count: unconfirmed.length } },
      impact: { key: "adv_extract_review_impact" },
      evidence: unconfirmed.slice(0, 4).map(doc => ({
        key: "adv_docs_named_ev" as TranslationKey,
        vars: { name: doc.name, type: `{{${DOC_TYPE_LABEL_KEYS[doc.type] ?? "adv_doc_other"}}}` },
      })),
      sources: unconfirmed.map(doc => ({ docType: doc.type, documentId: doc.id })),
      confidence: CONFIDENCE.observed,
      actionLabel: "sme_action_upload_documents",
      actionHref: "/sme/kyb",
    });
  }

  const awaitingReview = documents.filter(doc => doc.status === "pending" || doc.status === "processing");
  if (awaitingReview.length > 0) {
    insights.push({
      id: "documents_awaiting_verification",
      type: "action",
      priority: "medium",
      title: { key: "adv_docs_awaiting_title" },
      detail: { key: "adv_docs_awaiting_detail", vars: { count: awaitingReview.length } },
      impact: { key: "adv_docs_awaiting_impact" },
      evidence: awaitingReview.slice(0, 4).map(doc => ({
        key: "adv_docs_named_ev" as TranslationKey,
        vars: { name: doc.name, type: `{{${DOC_TYPE_LABEL_KEYS[doc.type] ?? "adv_doc_other"}}}` },
      })),
      sources: awaitingReview.map(doc => ({ docType: doc.type, documentId: doc.id })),
      confidence: CONFIDENCE.observed,
    });
  }

  const dated = documents.filter(doc => doc.expiresAt != null);
  const expired = dated.filter(doc => daysUntil(doc.expiresAt!, now) < 0);
  const expiring = dated.filter(doc => {
    const days = daysUntil(doc.expiresAt!, now);
    return days >= 0 && days <= EXPIRY_WARNING_DAYS;
  });

  if (expired.length > 0 || expiring.length > 0) {
    const affected = [...expired, ...expiring];
    insights.push({
      id: "documents_expiring",
      type: "risk",
      priority: expired.length > 0 ? "critical" : "high",
      title: { key: expired.length > 0 ? "adv_docs_expired_title" : "adv_docs_expiring_title" },
      detail: {
        key: expired.length > 0 ? "adv_docs_expired_detail" : "adv_docs_expiring_detail",
        vars: { count: expired.length > 0 ? expired.length : expiring.length, days: EXPIRY_WARNING_DAYS },
      },
      impact: { key: "adv_docs_expiring_impact" },
      evidence: affected.slice(0, 4).map(doc => {
        const days = daysUntil(doc.expiresAt!, now);
        return days < 0
          ? { key: "adv_docs_expired_ev" as TranslationKey, vars: { name: doc.name, days: Math.abs(days) } }
          : { key: "adv_docs_expiring_ev" as TranslationKey, vars: { name: doc.name, days } };
      }),
      sources: affected.map(doc => ({ docType: doc.type, documentId: doc.id })),
      confidence: CONFIDENCE.observed,
      actionLabel: "sme_action_upload_documents",
      actionHref: "/sme/kyb",
    });
  }

  return insights;
}

function noDocumentsInsight(documents: Document[]): Insight | null {
  if (documents.length > 0) return null;
  return {
    id: "no_documents",
    type: "action",
    priority: "critical",
    title: { key: "adv_no_docs_title" },
    detail: { key: "adv_no_docs_detail" },
    impact: { key: "adv_no_docs_impact" },
    evidence: [{ key: "adv_no_docs_ev_1" }, { key: "adv_no_docs_ev_2" }],
    sources: [],
    confidence: CONFIDENCE.observed,
    actionLabel: "sme_action_upload_documents",
    actionHref: "/sme/kyb",
  };
}

function debtRatioInsight(
  financialIdentity: FinancialIdentity,
  financialData: FinancialDataStatus | undefined,
  companyId?: number,
): Insight | null {
  const debtRatio = financialIdentity.debtRatio;
  if (debtRatio == null) return null;

  const sources = dedupeSources([
    slotSource(financialData?.totalLiabilities),
    slotSource(financialData?.totalAssets),
  ]);
  const liabilities = financialData?.totalLiabilities.value ?? financialIdentity.totalLiabilities ?? null;
  const assets = financialData?.totalAssets.value ?? financialIdentity.totalAssets ?? null;

  const evidence: Phrase[] = [
    { key: "adv_debt_ev_ratio", vars: { ratio: ratio(debtRatio), limit: ratio(DEBT_RATIO_LIMIT) } },
  ];
  if (liabilities != null && assets != null) {
    evidence.push({ key: "adv_debt_ev_inputs", vars: { liabilities: money(liabilities), assets: money(assets) } });
  }
  evidence.push({ key: "adv_debt_ev_rule" });

  if (debtRatio >= DEBT_RATIO_LIMIT) {
    const reduction = assets != null ? Math.max(0, (liabilities ?? 0) - assets * DEBT_RATIO_LIMIT) : null;
    if (reduction != null) {
      evidence.push({ key: "adv_debt_ev_reduction", vars: { amount: money(reduction) } });
    }
    return {
      id: "debt_ratio_above_limit",
      type: "risk",
      priority: debtRatio >= DEBT_RATIO_SEVERE ? "critical" : "high",
      title: { key: "adv_debt_high_title" },
      detail: {
        key: reduction != null ? "adv_debt_high_detail_reduction" : "adv_debt_high_detail",
        vars: { ratio: ratio(debtRatio), limit: ratio(DEBT_RATIO_LIMIT), amount: reduction != null ? money(reduction) : "" },
      },
      impact: { key: "adv_debt_high_impact", vars: { limit: ratio(DEBT_RATIO_LIMIT) } },
      evidence,
      sources,
      confidence: confidenceForSources(sources, CONFIDENCE.platform),
      actionLabel: "sme_action_view_financial_profile",
      actionHref: companyId != null ? `/companies/${companyId}` : undefined,
    };
  }

  return {
    id: "debt_ratio_within_limit",
    type: "achievement",
    priority: "low",
    title: { key: "adv_debt_ok_title" },
    detail: { key: "adv_debt_ok_detail", vars: { ratio: ratio(debtRatio), limit: ratio(DEBT_RATIO_LIMIT) } },
    impact: { key: "adv_debt_ok_impact" },
    evidence,
    sources,
    confidence: confidenceForSources(sources, CONFIDENCE.platform),
    actionLabel: "sme_action_view_financial_profile",
    actionHref: companyId != null ? `/companies/${companyId}` : undefined,
  };
}

function liquidityInsight(
  financialIdentity: FinancialIdentity,
  financialData: FinancialDataStatus | undefined,
  companyId?: number,
): Insight | null {
  const currentRatio = financialIdentity.currentRatio;
  if (currentRatio == null || currentRatio >= CURRENT_RATIO_FLOOR) return null;

  const sources = dedupeSources([
    slotSource(financialData?.currentAssets),
    slotSource(financialData?.currentLiabilities),
  ]);

  const evidence: Phrase[] = [
    { key: "adv_liquidity_ev_ratio", vars: { ratio: ratio(currentRatio), floor: ratio(CURRENT_RATIO_FLOOR) } },
    { key: "adv_liquidity_ev_score", vars: { score: pct(financialIdentity.liquidityScore) } },
  ];
  const currentAssets = financialData?.currentAssets.value;
  const currentLiabilities = financialData?.currentLiabilities.value;
  if (currentAssets != null && currentLiabilities != null) {
    evidence.push({
      key: "adv_liquidity_ev_inputs",
      vars: { assets: money(currentAssets), liabilities: money(currentLiabilities) },
    });
  }

  return {
    id: "current_ratio_below_floor",
    type: "risk",
    priority: "high",
    title: { key: "adv_liquidity_title" },
    detail: { key: "adv_liquidity_detail", vars: { ratio: ratio(currentRatio), floor: ratio(CURRENT_RATIO_FLOOR) } },
    impact: { key: "adv_liquidity_impact" },
    evidence,
    sources,
    confidence: confidenceForSources(sources, CONFIDENCE.platform),
    actionLabel: "sme_action_view_financial_profile",
    actionHref: companyId != null ? `/companies/${companyId}` : undefined,
  };
}

function profitabilityInsight(
  financialIdentity: FinancialIdentity,
  financialData: FinancialDataStatus | undefined,
  companyId?: number,
): Insight | null {
  const netProfit = financialData?.netProfit.value ?? financialIdentity.netProfit ?? null;
  const revenue = financialData?.revenue.value ?? financialIdentity.revenue ?? null;
  if (netProfit == null) return null;

  const sources = dedupeSources([slotSource(financialData?.netProfit), slotSource(financialData?.revenue)]);
  const margin = revenue != null && revenue > 0 ? (netProfit / revenue) * 100 : null;

  const evidence: Phrase[] = [{ key: "adv_profit_ev_net", vars: { amount: money(netProfit) } }];
  if (revenue != null) evidence.push({ key: "adv_profit_ev_revenue", vars: { amount: money(revenue) } });
  if (margin != null) evidence.push({ key: "adv_profit_ev_margin", vars: { margin: margin.toFixed(1) } });
  evidence.push({ key: "adv_profit_ev_check" });

  if (netProfit <= 0) {
    return {
      id: "net_profit_not_positive",
      type: "risk",
      priority: "high",
      title: { key: "adv_profit_negative_title" },
      detail: { key: "adv_profit_negative_detail", vars: { amount: money(netProfit) } },
      impact: { key: "adv_profit_negative_impact" },
      evidence,
      sources,
      confidence: confidenceForSources(sources, CONFIDENCE.platform),
      actionLabel: "sme_action_view_financial_profile",
      actionHref: companyId != null ? `/companies/${companyId}` : undefined,
    };
  }

  return {
    id: "net_profit_positive",
    type: "achievement",
    priority: "low",
    title: { key: "adv_profit_positive_title" },
    detail: {
      key: margin != null ? "adv_profit_positive_detail_margin" : "adv_profit_positive_detail",
      vars: { amount: money(netProfit), margin: margin != null ? margin.toFixed(1) : "" },
    },
    impact: { key: "adv_profit_positive_impact" },
    evidence,
    sources,
    confidence: confidenceForSources(sources, CONFIDENCE.platform),
    actionLabel: "sme_action_view_financial_profile",
    actionHref: companyId != null ? `/companies/${companyId}` : undefined,
  };
}

function creditScoreInsight(financialIdentity: FinancialIdentity, companyId?: number): Insight | null {
  const creditScore = financialIdentity.creditScore;
  if (creditScore <= 0 || creditScore >= CREDIT_SCORE_TARGET) return null;

  return {
    id: "credit_score_below_target",
    type: "action",
    priority: "medium",
    title: { key: "adv_credit_title" },
    detail: {
      key: "adv_credit_detail",
      vars: { score: pct(creditScore), target: CREDIT_SCORE_TARGET, gap: pct(CREDIT_SCORE_TARGET - creditScore) },
    },
    impact: { key: "adv_credit_impact", vars: { target: CREDIT_SCORE_TARGET } },
    evidence: [
      { key: "adv_credit_ev_score", vars: { score: pct(creditScore), target: CREDIT_SCORE_TARGET } },
      { key: "adv_credit_ev_solvency", vars: { score: pct(financialIdentity.solvencyScore) } },
      { key: "adv_credit_ev_profitability", vars: { score: pct(financialIdentity.profitabilityScore) } },
      { key: "adv_credit_ev_rule" },
    ],
    sources: [],
    confidence: CONFIDENCE.platform,
    actionLabel: "sme_action_view_financial_profile",
    actionHref: companyId != null ? `/companies/${companyId}` : undefined,
  };
}

function riskFlagsInsight(financialIdentity: FinancialIdentity, companyId?: number): Insight | null {
  const flags = financialIdentity.riskFlags ?? [];
  if (flags.length === 0) return null;

  return {
    id: "financial_risk_flags",
    type: "risk",
    priority: "medium",
    title: { key: "adv_risk_flags_title" },
    detail: { key: "adv_risk_flags_detail", vars: { count: flags.length } },
    impact: { key: "adv_risk_flags_impact" },
    evidence: flags.slice(0, 5).map(flag => ({ key: "adv_risk_flags_ev" as TranslationKey, vars: { flag } })),
    sources: [],
    confidence: CONFIDENCE.platform,
    actionLabel: "sme_action_view_financial_profile",
    actionHref: companyId != null ? `/companies/${companyId}` : undefined,
  };
}

function compositeRiskInsight(summary: CompanySummary, companyId?: number): Insight | null {
  const risk = summary.compositeRisk;
  if (!risk || risk.triggers.length === 0) return null;

  return {
    id: "composite_risk_triggers",
    type: "risk",
    priority: risk.riskBand === "high" ? "critical" : "high",
    title: { key: "adv_composite_risk_title" },
    detail: {
      key: "adv_composite_risk_detail",
      vars: { score: pct(risk.compositeRiskScore), count: risk.triggers.length },
    },
    impact: { key: "adv_composite_risk_impact" },
    evidence: [
      ...risk.triggers.map(trigger => {
        const key = riskTriggerLabelKey(trigger);
        return key
          ? { key }
          : { key: "adv_risk_flags_ev" as TranslationKey, vars: { flag: trigger.replace(/_/g, " ") } };
      }),
      { key: "adv_composite_risk_ev_breakdown", vars: {
        financial: pct(risk.financialRisk),
        operational: pct(risk.operationalRisk),
        compliance: pct(risk.complianceRisk),
        market: pct(risk.marketRisk),
      } },
    ],
    sources: [],
    confidence: CONFIDENCE.platform,
    actionLabel: "sme_action_view_financial_profile",
    actionHref: companyId != null ? `/companies/${companyId}` : undefined,
  };
}

function readinessGapInsights(summary: CompanySummary): Insight[] {
  const breakdown = summary.readinessBreakdown;
  if (!breakdown) return [];

  return breakdown.categories
    .filter(category => category.checks.some(check => !check.met))
    .sort((a, b) => a.score / a.maxScore - b.score / b.maxScore)
    .slice(0, 3)
    .map(category => {
      const unmet = category.checks.filter(check => !check.met);
      const gained = category.maxScore - category.score;
      return {
        id: `readiness_gap_${category.key}`,
        type: "action" as InsightType,
        priority: (category.status === "critical"
          ? "critical"
          : category.status === "needs_work"
            ? "high"
            : "medium") as InsightPriority,
        title: { key: "adv_readiness_title" as TranslationKey, vars: { category: `{{${READINESS_CATEGORY_LABELS[category.key]}}}` } },
        detail: {
          key: "adv_readiness_detail" as TranslationKey,
          vars: {
            category: `{{${READINESS_CATEGORY_LABELS[category.key]}}}`,
            score: pct(category.score),
            max: pct(category.maxScore),
            count: unmet.length,
          },
        },
        impact: {
          key: "adv_readiness_impact" as TranslationKey,
          vars: { points: pct(gained), overall: pct(breakdown.overallScore), projected: pct(breakdown.projectedScore) },
        },
        evidence: unmet.map(check => {
          const key = checkLabelKey(check.key);
          return key
            ? { key: "adv_readiness_ev_unmet" as TranslationKey, vars: { check: `{{${key}}}` } }
            : { key: "adv_readiness_ev_unmet" as TranslationKey, vars: { check: check.key.replace(/_/g, " ") } };
        }),
        sources: [],
        confidence: CONFIDENCE.platform,
        actionLabel: "sme_action_update_compliance" as TranslationKey,
        actionHref: READINESS_ACTION_HREF[category.key],
      };
    });
}

function esgInsight(esg: EsgAssessment | undefined, companyId?: number): Insight | null {
  if (!esg) {
    return {
      id: "esg_not_assessed",
      type: "action",
      priority: "medium",
      title: { key: "adv_esg_missing_title" },
      detail: { key: "adv_esg_missing_detail" },
      impact: { key: "adv_esg_missing_impact" },
      evidence: [
        { key: "adv_esg_missing_ev_docs" },
        { key: "adv_esg_missing_ev_no_score" },
      ],
      sources: [],
      confidence: CONFIDENCE.observed,
      actionLabel: "sme_action_complete_esg",
      actionHref: companyId != null ? `/companies/${companyId}` : undefined,
    };
  }

  const evidence: Phrase[] = [
    { key: "adv_esg_ev_pillars", vars: {
      environmental: pct(esg.environmentalScore),
      social: pct(esg.socialScore),
      governance: pct(esg.governanceScore),
    } },
    { key: "adv_esg_ev_rating", vars: { rating: esg.rating, score: pct(esg.overallScore) } },
  ];
  if (esg.industryPercentile != null) {
    evidence.push({ key: "adv_esg_ev_percentile", vars: { percentile: pct(esg.industryPercentile) } });
  }
  if (esg.renewableEnergyPct != null) {
    evidence.push({ key: "adv_esg_ev_renewable", vars: { pct: pct(esg.renewableEnergyPct) } });
  }

  if (esg.overallScore >= ESG_STRONG_SCORE) {
    return {
      id: "esg_strong",
      type: "achievement",
      priority: "low",
      title: { key: "adv_esg_strong_title", vars: { rating: esg.rating } },
      detail: { key: "adv_esg_strong_detail", vars: { score: pct(esg.overallScore), rating: esg.rating } },
      impact: { key: "adv_esg_strong_impact" },
      evidence,
      sources: [],
      confidence: CONFIDENCE.platform,
      actionLabel: "sme_action_view_opportunity",
      actionHref: "/marketplace",
    };
  }

  const weakest = [
    { key: "adv_esg_pillar_environmental" as TranslationKey, score: esg.environmentalScore },
    { key: "adv_esg_pillar_social" as TranslationKey, score: esg.socialScore },
    { key: "adv_esg_pillar_governance" as TranslationKey, score: esg.governanceScore },
  ].sort((a, b) => a.score - b.score)[0];

  return {
    id: "esg_below_target",
    type: "opportunity",
    priority: "medium",
    title: { key: "adv_esg_gap_title" },
    detail: {
      key: "adv_esg_gap_detail",
      vars: {
        score: pct(esg.overallScore),
        target: ESG_STRONG_SCORE,
        gap: pct(ESG_STRONG_SCORE - esg.overallScore),
        pillar: `{{${weakest.key}}}`,
        pillarScore: pct(weakest.score),
      },
    },
    impact: { key: "adv_esg_gap_impact", vars: { target: ESG_STRONG_SCORE } },
    evidence,
    sources: [],
    confidence: CONFIDENCE.platform,
    actionLabel: "sme_action_complete_esg",
    actionHref: companyId != null ? `/companies/${companyId}` : undefined,
  };
}

function carbonInsight(carbon: CarbonAccounting | undefined, companyId?: number): Insight | null {
  if (!carbon) return null;

  const reduced = (carbon.reductionFromPriorYear ?? 0) > 0;
  return {
    id: "carbon_accounting",
    type: reduced ? "achievement" : "action",
    priority: "low",
    title: { key: reduced ? "adv_carbon_down_title" : "adv_carbon_title", vars: { year: carbon.year } },
    detail: {
      key: reduced ? "adv_carbon_down_detail" : "adv_carbon_detail",
      vars: {
        total: carbon.totalEmissions.toFixed(1),
        year: carbon.year,
        reduction: (carbon.reductionFromPriorYear ?? 0).toFixed(1),
        progress: pct(carbon.netZeroProgress),
      },
    },
    impact: { key: "adv_carbon_impact" },
    evidence: [
      { key: "adv_carbon_ev_scope1", vars: { value: carbon.scope1Emissions.toFixed(1) } },
      { key: "adv_carbon_ev_scope2", vars: { value: carbon.scope2Emissions.toFixed(1) } },
      { key: "adv_carbon_ev_scope3", vars: { value: carbon.scope3Emissions.toFixed(1) } },
      ...(carbon.netZeroTarget != null
        ? [{ key: "adv_carbon_ev_target" as TranslationKey, vars: { year: carbon.netZeroTarget, progress: pct(carbon.netZeroProgress) } }]
        : []),
    ],
    sources: [],
    confidence: CONFIDENCE.platform,
    actionLabel: "sme_action_complete_esg",
    actionHref: companyId != null ? `/companies/${companyId}` : undefined,
  };
}

function matchInsights(matches: MatchedOpportunity[]): Insight[] {
  if (matches.length === 0) return [];

  const ranked = [...matches].sort((a, b) => b.matchScore - a.matchScore);

  return ranked.slice(0, MAX_MATCH_INSIGHTS).map(match => {
    const unmet = match.criteria.filter(criterion => !criterion.met);
    const met = match.criteria.filter(criterion => criterion.met);

    return {
      id: `match_${match.id}`,
      type: (unmet.length === 0 ? "opportunity" : "action") as InsightType,
      priority: (match.matchScore >= 80 ? "high" : "medium") as InsightPriority,
      title: {
        key: (unmet.length === 0 ? "adv_match_ready_title" : "adv_match_gap_title") as TranslationKey,
        vars: { title: match.title, amount: match.amountLabel },
      },
      detail: {
        key: (unmet.length === 0 ? "adv_match_ready_detail" : "adv_match_gap_detail") as TranslationKey,
        vars: {
          title: match.title,
          provider: match.provider,
          amount: match.amountLabel,
          currency: match.currency,
          score: pct(match.matchScore),
          met: met.length,
          total: match.criteria.length,
          unmet: unmet.length,
        },
      },
      impact: {
        key: "adv_match_impact" as TranslationKey,
        vars: { probability: pct(match.approvalProbability), amount: match.amountLabel, applicants: match.applicantCount },
      },
      evidence: [
        { key: "adv_match_ev_score" as TranslationKey, vars: { score: pct(match.matchScore), label: match.matchLabel } },
        ...unmet.slice(0, 3).map(criterion => ({
          key: "adv_match_ev_unmet" as TranslationKey,
          vars: { criterion: criterion.label },
        })),
        ...met.slice(0, 2).map(criterion => ({
          key: "adv_match_ev_met" as TranslationKey,
          vars: { criterion: criterion.label },
        })),
      ],
      sources: [],
      confidence: CONFIDENCE.platform,
      actionLabel: "sme_action_view_opportunity" as TranslationKey,
      actionHref: `/marketplace/${match.id}`,
    };
  });
}

function verificationProgressInsight(summary: CompanySummary): Insight | null {
  if (summary.requiredDocuments <= 0) return null;
  if (summary.verifiedDocuments >= summary.requiredDocuments) {
    return {
      id: "verification_complete",
      type: "achievement",
      priority: "low",
      title: { key: "adv_verification_done_title" },
      detail: {
        key: "adv_verification_done_detail",
        vars: { verified: summary.verifiedDocuments, required: summary.requiredDocuments },
      },
      impact: { key: "adv_verification_done_impact" },
      evidence: [
        { key: "adv_verification_ev_counts", vars: { verified: summary.verifiedDocuments, required: summary.requiredDocuments } },
        { key: "adv_verification_ev_progress", vars: { progress: pct(summary.verificationProgress) } },
      ],
      sources: [],
      confidence: CONFIDENCE.observed,
      actionLabel: "sme_action_upload_documents",
      actionHref: "/sme/kyb",
    };
  }

  return {
    id: "verification_incomplete",
    type: "action",
    priority: summary.verificationProgress < 50 ? "high" : "medium",
    title: { key: "adv_verification_gap_title" },
    detail: {
      key: "adv_verification_gap_detail",
      vars: {
        verified: summary.verifiedDocuments,
        required: summary.requiredDocuments,
        remaining: summary.requiredDocuments - summary.verifiedDocuments,
        progress: pct(summary.verificationProgress),
      },
    },
    impact: { key: "adv_verification_gap_impact" },
    evidence: [
      { key: "adv_verification_ev_counts", vars: { verified: summary.verifiedDocuments, required: summary.requiredDocuments } },
      { key: "adv_verification_ev_pending", vars: { pending: summary.pendingDocuments } },
      { key: "adv_verification_ev_progress", vars: { progress: pct(summary.verificationProgress) } },
    ],
    sources: [],
    confidence: CONFIDENCE.observed,
    actionLabel: "sme_action_upload_documents",
    actionHref: "/sme/kyb",
  };
}

export function lastAnalyzedAt(input: AdvisorInput): string | null {
  const candidates: string[] = [];
  if (input.financialIdentity?.createdAt) candidates.push(input.financialIdentity.createdAt);
  if (input.esg?.createdAt) candidates.push(input.esg.createdAt);
  if (input.carbon?.createdAt) candidates.push(input.carbon.createdAt);
  for (const doc of input.documents ?? []) {
    if (doc.verifiedAt) candidates.push(doc.verifiedAt);
    else if (doc.createdAt) candidates.push(doc.createdAt);
  }
  if (candidates.length === 0) return null;
  return candidates.reduce((latest, current) =>
    new Date(current).getTime() > new Date(latest).getTime() ? current : latest);
}

export function buildInsights(input: AdvisorInput, now: number = Date.now()): Insight[] {
  const insights: Insight[] = [];
  const documents = input.documents ?? [];

  const empty = noDocumentsInsight(documents);
  if (empty) insights.push(empty);

  insights.push(...documentStateInsights(documents, now));

  if (input.financialData) {
    const missing = missingFinancialInsight(input.financialData, input.companyId);
    if (missing) insights.push(missing);

    const mismatch = periodMismatchInsight(input.financialData);
    if (mismatch) insights.push(mismatch);

    const estimated = estimatedValueInsight(input.financialData);
    if (estimated) insights.push(estimated);

    const ready = readyToGenerateInsight(input.financialData, input.financialIdentity, input.companyId);
    if (ready) insights.push(ready);
  }

  if (input.financialIdentity) {
    const debt = debtRatioInsight(input.financialIdentity, input.financialData, input.companyId);
    if (debt) insights.push(debt);

    const liquidity = liquidityInsight(input.financialIdentity, input.financialData, input.companyId);
    if (liquidity) insights.push(liquidity);

    const profit = profitabilityInsight(input.financialIdentity, input.financialData, input.companyId);
    if (profit) insights.push(profit);

    const credit = creditScoreInsight(input.financialIdentity, input.companyId);
    if (credit) insights.push(credit);

    const flags = riskFlagsInsight(input.financialIdentity, input.companyId);
    if (flags) insights.push(flags);
  }

  if (input.summary) {
    const composite = compositeRiskInsight(input.summary, input.companyId);
    if (composite) insights.push(composite);

    insights.push(...readinessGapInsights(input.summary));

    const verification = verificationProgressInsight(input.summary);
    if (verification) insights.push(verification);
  }

  const esg = esgInsight(input.esg, input.companyId);
  if (esg) insights.push(esg);

  const carbon = carbonInsight(input.carbon, input.companyId);
  if (carbon) insights.push(carbon);

  insights.push(...matchInsights(input.matches ?? []));

  return insights.sort((a, b) => {
    const byPriority = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    return byPriority !== 0 ? byPriority : b.confidence - a.confidence;
  });
}
