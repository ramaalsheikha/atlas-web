export type CompanyStatus = "active" | "pending" | "suspended" | "verified";

export interface Company {
  id: number;
  name: string;
  registrationNumber?: string | null;
  industry: string;
  sector?: string | null;
  country: string;
  foundedYear?: number | null;
  employeeCount?: number | null;
  annualRevenue?: number | null;
  website?: string | null;
  description?: string | null;
  status: CompanyStatus;
  governorate?: string | null;
  companyType?: string | null;
  fundingReadinessScore?: number | null;
  financialIdentityScore?: number | null;
  esgScore?: number | null;
  phone?: string | null;
  address?: string | null;
  ownerFullName?: string | null;
  ownerNationalId?: string | null;
  ownerEmail?: string | null;
  ownerPhone?: string | null;
  ownerJobTitle?: string | null;
  createdAt: string;
}

export interface CompanyInput {
  name: string;
  registrationNumber?: string;
  industry: string;
  sector?: string;
  country: string;
  governorate?: string;
  companyType?: string;
  foundedYear?: number;
  employeeCount?: number;
  annualRevenue?: number;
  website?: string;
  description?: string;
}

export interface CompanyUpdate {
  industry?: string;
  sector?: string;
  companyType?: string;
  foundedYear?: number;
  employeeCount?: number;
  annualRevenue?: number;
  website?: string;
  description?: string;
  phone?: string;
  address?: string;
  ownerFullName?: string;
  ownerEmail?: string;
  ownerPhone?: string;
  ownerJobTitle?: string;
}

export interface ActivityItem {
  id: number;
  type: string;
  description: string;
  createdAt: string;
}

export type ReadinessTier = "excellent" | "high" | "medium" | "low";
export type ReadinessCategoryKey = "financial" | "documentation" | "business" | "credit" | "esg" | "compliance";
export type ReadinessCategoryStatus = "strong" | "good" | "needs_work" | "critical";

export interface ReadinessCheck {
  key: string;
  met: boolean;
}

export interface ReadinessCategoryBreakdown {
  key: ReadinessCategoryKey;
  score: number;
  maxScore: number;
  status: ReadinessCategoryStatus;
  checks: ReadinessCheck[];
}

export interface ReadinessBreakdown {
  overallScore: number;
  projectedScore: number;
  tier: ReadinessTier;
  categories: ReadinessCategoryBreakdown[];
}

export type RiskBand = "low" | "medium" | "high";

export interface CompositeRisk {
  companyId: number;
  compositeRiskScore: number;
  financialRisk: number;
  operationalRisk: number;
  complianceRisk: number;
  marketRisk: number;
  riskBand: RiskBand;
  triggers: string[];
}

export interface CompanySummary {
  companyId: number;
  financialIdentityScore: number | null;
  fundingReadinessScore: number | null;
  esgScore: number | null;
  carbonFootprint: number | null;
  activeApplications: number;
  matchedOpportunities: number;
  pendingDocuments: number;
  verifiedDocuments: number;
  requiredDocuments: number;
  verificationProgress: number;
  readinessBreakdown?: ReadinessBreakdown | null;
  compositeRisk?: CompositeRisk | null;
  recentActivity?: ActivityItem[];
}

export type FundingReadiness = "low" | "medium" | "high" | "excellent";
export type FinancialIdentityStatus = "draft" | "active" | "expired";

export interface FinancialIdentity {
  id: number;
  companyId: number;
  overallScore: number;
  creditScore: number;
  liquidityScore: number;
  solvencyScore: number;
  profitabilityScore: number;
  riskScore: number;
  fundingReadiness: FundingReadiness;
  revenue?: number | null;
  netProfit?: number | null;
  totalAssets?: number | null;
  totalLiabilities?: number | null;
  cashFlow?: number | null;
  debtRatio?: number | null;
  currentRatio?: number | null;
  aiInsights?: string | null;
  aiInsightsAr?: string | null;
  riskFlags?: string[] | null;
  status: FinancialIdentityStatus;
  createdAt: string;
}

export interface FinancialIdentityInput {
  revenue: number;
  netProfit: number;
  totalAssets: number;
  totalLiabilities: number;
  cashFlow: number;
  currentAssets?: number;
  currentLiabilities?: number;
}

export interface ScoreHistoryPoint {
  date: string;
  overallScore: number;
  creditScore: number;
  esgScore: number;
}

export type EsgRating = "AAA" | "AA" | "A" | "BBB" | "BB" | "B" | "CCC";

export interface EsgAssessment {
  id: number;
  companyId: number;
  overallScore: number;
  environmentalScore: number;
  socialScore: number;
  governanceScore: number;
  rating: EsgRating;
  renewableEnergyPct?: number | null;
  wasteRecyclingPct?: number | null;
  employeeDiversityPct?: number | null;
  boardIndependencePct?: number | null;
  antiCorruptionPolicy?: boolean | null;
  recommendations?: string | null;
  industryPercentile?: number | null;
  industryPercentileStatus?: string | null;
  industryPercentileNote?: string | null;
  createdAt: string;
}

export interface EsgInput {
  renewableEnergyPct: number;
  wasteRecyclingPct: number;
  waterUsageReduction?: number;
  employeeDiversityPct: number;
  employeeTrainingHours?: number;
  communityInvestment?: number;
  boardIndependencePct: number;
  antiCorruptionPolicy: boolean;
  transparencyReport?: boolean;
}

export interface AppConfig {
  aiEnabled: boolean;
  aiReady: boolean;
}

export interface EsgEstimate {
  indicativeScore: number;
  indicativeGrade: string;
  intensityClass: string;
  scope1Tons: number;
  scope2Tons: number;
  scope3Tons: number;
  totalTons: number;
  basedOnAssessment: boolean;
}

export interface EsgBenchmark {
  industry: string;
  avgEnvironmental: number;
  avgSocial: number;
  avgGovernance: number;
  avgOverall: number;
}

export interface CarbonAccounting {
  id: number;
  companyId: number;
  year: number;
  totalEmissions: number;
  scope1Emissions: number;
  scope2Emissions: number;
  scope3Emissions: number;
  netZeroTarget?: number | null;
  netZeroProgress: number;
  reductionFromPriorYear?: number | null;
  offsetCredits?: number | null;
  recommendations?: string | null;
  createdAt: string;
}

export interface CarbonInput {
  year: number;
  scope1Emissions: number;
  scope2Emissions: number;
  scope3Emissions: number;
  netZeroTarget?: number;
  offsetCredits?: number;
}

export interface CarbonHistoryPoint {
  year: number;
  totalEmissions: number;
  scope1Emissions: number;
  scope2Emissions: number;
  scope3Emissions: number;
}

export type FundingType = "loan" | "grant" | "programme" | "investment" | "government";
export type FundingOpportunityStatus = "active" | "closed" | "upcoming";

export type ProviderType = "government" | "funding_institution" | "bank";

export interface FundingOpportunity {
  id: string;
  title: string;
  provider: string;
  type: string;
  currency: string;
  amountLabel: string;
  applicantCount: number;
  description: string;
  status: string;
  providerType?: ProviderType | null;
}

export interface FundingOpportunityDetail {
  id: string;
  title: string;
  provider: string;
  type: string;
  currency: string;
  amountLabel: string;
  minRevenue: string;
  eligibility: string;
  industries: string[];
  providerType?: ProviderType | null;
  interestRate?: number | null;
  programDetailsDocumentUrl?: string | null;
}

export interface MatchCriterion {
  label: string;
  labelAr?: string;
  met: boolean;
}

export interface MatchedOpportunity {
  id: string;
  title: string;
  provider: string;
  type: string;
  currency: string;
  amountLabel: string;
  applicantCount: number;
  matchLabel: string;
  matchScore: number;
  criteria: MatchCriterion[];
  approvalProbability: number;
  approvalProbabilityStatus?: string | null;
  approvalProbabilityNote?: string | null;
  approvalProbabilityNoteAr?: string | null;
  providerType?: ProviderType | null;
}

export interface MatchExplanation {
  opportunityId: string;
  title: string;
  matchScore: number;
  matchLabel: string;
  criteria: MatchCriterion[];
  whyEn: string;
  whyAr: string;
  improveEn: string[];
  improveAr: string[];
  aiAvailable: boolean;
}

export type ApplicationStatus = "draft" | "submitted" | "under_review" | "approved" | "rejected" | "disbursed";

export interface Application {
  id: number;
  companyId: number;
  opportunityId: number;
  opportunitySlug: string;
  type: FundingType;
  requestedAmount: number;
  currency: string;
  purpose?: string | null;
  status: ApplicationStatus;
  aiRiskScore?: number | null;
  reviewNotes?: string | null;
  approvedAmount?: number | null;
  submittedAt?: string | null;
  disbursedAt?: string | null;
  updatedAt?: string | null;
  createdAt: string;
  companyName?: string | null;
  opportunityTitle?: string | null;
}

export interface ApplicationInput {
  opportunityId: string;
  requestedAmount: number;
  purpose?: string;
  status?: "draft" | "submitted";
}

export interface ApplicationUpdate {
  status?: ApplicationStatus;
  reviewNotes?: string;
  approvedAmount?: number;
}

export interface ApplicationStats {
  total: number;
  draft: number;
  submitted: number;
  underReview: number;
  approved: number;
  rejected: number;
  disbursed: number;
  totalApprovedAmount: number;
}

export type DocumentType = "income_statement" | "balance_sheet" | "cash_flow_statement" | "bank_statement" | "commercial_registration" | "tax_clearance" | "social_security_report" | "payroll_summary" | "electricity_bill" | "water_bill" | "fuel_invoice" | "waste_report" | "municipality_license" | "employee_id" | "owner_id" | "other";
export type DocumentStatus = "pending" | "processing" | "verified" | "rejected";

export interface Document {
  id: number;
  companyId: number;
  name: string;
  type: DocumentType;
  status: DocumentStatus;
  fileUrl?: string | null;
  fileSize?: number | null;
  ocrExtracted?: boolean;
  ocrData?: string | null;
  extractionStatus?: ExtractionStatus | null;
  verifiedAt?: string | null;
  expiresAt?: string | null;
  createdAt: string;
}

export interface DocumentInput {
  companyId: number;
  name: string;
  type: DocumentType;
  file: File;
}

export interface DocumentUpdate {
  status?: DocumentStatus;
  ocrData?: string;
}

export type ExtractionStatus = "processing" | "pending_review" | "confirmed" | "failed";
export type ExtractionFieldValue = string | number | string[] | null;
export type ExtractionFieldFlag = "verified" | "unverified" | "null";

export interface Extraction {
  id: number;
  documentId: number;
  status: ExtractionStatus;
  docType?: string | null;
  schemaVersion?: number | null;
  fields?: Record<string, ExtractionFieldValue> | null;
  fieldFlags?: Record<string, ExtractionFieldFlag> | null;
  warnings?: string[] | null;
  confirmedFields?: Record<string, ExtractionFieldValue> | null;
  ocrConfidence?: number | null;
  compositeConfidence?: number | null;
  error?: string | null;
  queuePosition?: number | null;
  confirmedAt?: string | null;
  createdAt: string;
}

export interface StartExtractionInput {
  docType?: string;
  lang?: "en" | "ar";
}

export interface FinancialDataSlot {
  value: number | null;
  source?: string | null;
  documentId?: number | null;
  period?: string | null;
  estimated: boolean;
}

export interface FinancialDataStatus {
  revenue: FinancialDataSlot;
  netProfit: FinancialDataSlot;
  totalAssets: FinancialDataSlot;
  totalLiabilities: FinancialDataSlot;
  cashFlow: FinancialDataSlot;
  currentAssets: FinancialDataSlot;
  currentLiabilities: FinancialDataSlot;
  complete: boolean;
  periodMismatch: string[];
}

export interface PlatformOverview {
  totalCompanies: number;
  verifiedCompanies: number;
  totalApplications: number;
  approvedApplications: number;
  totalFundingDisbursed: number;
  avgFinancialScore: number;
  avgEsgScore: number;
  avgCarbonFootprint: number;
  activeOpportunities: number;
  approvalRate?: number;
  avgTimeToFunding?: number;
}

export interface FundingTrendPoint {
  month: string;
  approved: number;
  disbursed: number;
  applications: number;
}

export interface ScoreDistributionBucket {
  range: string;
  count: number;
}

export type NotificationType = "info" | "success" | "warning" | "error";

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  relatedEntityType?: string | null;
  relatedEntityId?: number | null;
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  accountId?: number;
  accountType?: number;
  accountStatus?: number;
  email?: string;
  expiresAt?: string;
  refreshToken?: string;
  refreshTokenExpiresAt?: string;
}

export interface RegistrationResponse {
  accountId: number;
  accountStatus: number;
  message: string;
}

export interface RegisterBankInput {
  institutionName: string;
  license: string;
  email: string;
  password: string;
  commercialRegisterDocument?: File | null;
}

export interface RegisterInvestorInput {
  firmName: string;
  focus: string;
  email: string;
  password: string;
}

export interface RegisterGovernmentInput {
  organizationName: string;
  department: string;
  email: string;
  phoneNumber: string;
  address: string;
  governorate: string;
  officerName: string;
  jobTitle: string;
  officerNationalId: string;
  officerEmail: string;
  mobileNumber: string;
  password: string;
  commercialRegisterDocument?: File | null;
  employeeIdDocument?: File | null;
  assignmentLetterDocument?: File | null;
}

export interface RegisterFundingInstitutionInput {
  organizationName: string;
  website: string | null;
  contactPersonName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  termsAccepted: boolean;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface RiskBucket {
  level: string;
  range: string;
  count: number;
  pct: number;
}

export interface StatusCount {
  status: string;
  count: number;
}

export interface ScoreBucket {
  range: string;
  count: number;
}

export interface BankDashboard {
  pendingReviewCount: number;
  activeProgrammesCount: number;
  approvalRate: number;
  riskDistribution: RiskBucket[];
  statusBreakdown: StatusCount[];
  scoreDistribution: ScoreBucket[];
}

export interface SmeDiscoveryItem {
  id: number;
  name: string;
  industry: string;
  governorate: string;
  status: string;
  employeeCount?: number | null;
  annualRevenue?: number | null;
  financialIdentityScore: number;
  esgScore: number;
  fundingReadinessScore: number;
  matchScore: number;
}

export interface PortfolioCompany {
  id: number;
  name: string;
  industry: string;
  governorate: string;
  financialIdentityScore: number;
  esgScore: number;
  fundingReadinessScore: number;
  riskCategory: string;
  applicationStatus?: string | null;
  requestedAmount: number;
  approvedAmount: number;
}

export interface BankPortfolio {
  totalRequestedAmount: number;
  totalApprovedAmount: number;
  approvalRate: number;
  activeSmes: number;
  avgFinancialScore: number;
  avgEsgScore: number;
  avgReadinessScore: number;
  riskDistribution: RiskBucket[];
  companies: PortfolioCompany[];
}

export interface CreditMemoCompany {
  id: number;
  name: string;
  registrationNumber: string;
  companyType?: string | null;
  industry: string;
  governorate: string;
  foundedYear?: number | null;
  employeeCount?: number | null;
  annualRevenue?: number | null;
  description?: string | null;
  verificationStatus: string;
  fundingReadinessScore: number;
}

export interface CreditMemoApplication {
  id: number;
  opportunityTitle: string;
  type: string;
  requestedAmount: number;
  currency: string;
  purpose?: string | null;
  status: string;
  aiRiskScore: number;
  submittedAt?: string | null;
}

export interface FinancialRatio {
  name: string;
  value: number;
  benchmark: string;
  status: string;
}

export interface CreditMemoFinancial {
  revenue: number;
  netProfit: number;
  totalAssets: number;
  totalLiabilities: number;
  equity: number;
  cashFlow: number;
  ratios: FinancialRatio[];
  aiInsights: string;
}

export interface CreditMemoNarrative {
  borrowerSummaryEn: string;
  borrowerSummaryAr: string;
  covenantsEn: string[];
  covenantsAr: string[];
  keyRisksEn: string[];
  keyRisksAr: string[];
  recommendationEn: string;
  recommendationAr: string;
  aiAvailable: boolean;
}

export interface CreditMemoCredit {
  creditScore: number;
  financialScore: number;
  riskCategory: string;
  probabilityOfDefault: number;
  lossGivenDefault: number;
  expectedLoss: number;
  fundingCapacityEstimate: number;
}

export interface CreditMemoCarbon {
  year: number;
  totalEmissions: number;
  scope1Emissions: number;
  scope2Emissions: number;
  scope3Emissions: number;
  netZeroTarget: number;
  netZeroProgress: number;
  reductionFromPriorYear?: number | null;
}

export interface CreditMemoEsg {
  overallScore: number;
  environmentalScore: number;
  socialScore: number;
  governanceScore: number;
  rating: string;
  industryPercentile?: number | null;
  renewableEnergyPct?: number | null;
  boardIndependencePct?: number | null;
  carbon?: CreditMemoCarbon | null;
}

export interface RiskFactor {
  category: string;
  level: string;
  detail: string;
}

export interface CreditMemoRecommendation {
  decision: string;
  confidence: number;
  recommendedAmount: number;
  tenorMonths: number;
  graceMonths: number;
  interestRate: number;
  monthlyInstallment: number;
  totalCostOfFinance: number;
  riskCategory: string;
}

export interface CreditMemo {
  reference: string;
  generatedAt: string;
  company: CreditMemoCompany;
  application: CreditMemoApplication;
  financial: CreditMemoFinancial;
  credit: CreditMemoCredit;
  esg: CreditMemoEsg;
  strengths: string[];
  riskFactors: RiskFactor[];
  recommendation: CreditMemoRecommendation;
}

export type ProgramStatus = "draft" | "scheduled" | "published" | "closed";

export interface FundingProgram {
  id: number;
  ownerAccountId: number;
  name: string;
  category: string;
  fundingType: string;
  description: string;
  objectives: string;
  organization: string;
  department: string;
  managerName: string;
  managerEmail: string;
  maxBudget: number;
  minFunding: number;
  maxFunding: number;
  maxBeneficiaries: number;
  fundingSource: string;
  disbursementMethod: string;
  graceMonths: number;
  interestRate: number;
  finalReviewDays: number;
  minBusinessAgeYears: number;
  maxEmployees: number;
  minRevenue: number;
  companyStatus: string;
  womenOwned: boolean;
  youthOwned: boolean;
  startupsEligible: boolean;
  exportOnly: boolean;
  requireCommercialRegistration: boolean;
  requireTaxRegistration: boolean;
  requireVatRegistration: boolean;
  industries: string;
  governorates: string;
  requiredDocuments: string;
  evaluationCriteria: string;
  workflowStages: string;
  matchingFields: string;
  openDate?: string | null;
  closeDate?: string | null;
  announceDate?: string | null;
  status: ProgramStatus;
  opportunityId?: number | null;
  providerType?: ProviderType | null;
  programDetailsDocumentUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GenerateProgramDescriptionInput {
  name?: string;
  category?: string;
  objectives?: string;
  fundingType?: string;
}

export interface GenerateProgramDescriptionResult {
  descriptionEn: string;
  descriptionAr: string;
}

export interface FundingProgramInput {
  name?: string;
  category?: string;
  fundingType?: string;
  description?: string;
  objectives?: string;
  organization?: string;
  department?: string;
  managerName?: string;
  managerEmail?: string;
  maxBudget?: number;
  minFunding?: number;
  maxFunding?: number;
  maxBeneficiaries?: number;
  fundingSource?: string;
  disbursementMethod?: string;
  graceMonths?: number;
  interestRate?: number;
  finalReviewDays?: number;
  minBusinessAgeYears?: number;
  maxEmployees?: number;
  minRevenue?: number;
  companyStatus?: string;
  womenOwned?: boolean;
  youthOwned?: boolean;
  startupsEligible?: boolean;
  exportOnly?: boolean;
  requireCommercialRegistration?: boolean;
  requireTaxRegistration?: boolean;
  requireVatRegistration?: boolean;
  industries?: string;
  governorates?: string;
  requiredDocuments?: string;
  evaluationCriteria?: string;
  workflowStages?: string;
  matchingFields?: string;
  openDate?: string | null;
  closeDate?: string | null;
  announceDate?: string | null;
  status?: ProgramStatus;
}

export interface ProgramStatusRow {
  id: number;
  name: string;
  status: string;
  appliedCount: number;
  approvedCount: number;
  maxBudget: number;
  approvedAmount: number;
  budgetUtilization: number;
}

export interface NameCount {
  name: string;
  count: number;
}

export interface GovDashboard {
  activeProgrammes: number;
  openApplications: number;
  approvedSmes: number;
  fundingDistributed: number;
  remainingBudget: number;
  programmes: ProgramStatusRow[];
  byGovernorate: NameCount[];
  bySector: NameCount[];
}

export interface GovernorateImpact {
  governorate: string;
  smes: number;
  funding: number;
  jobs: number;
  womenLed: number;
  youthLed: number;
}

export interface TrendPoint {
  period: string;
  value: number;
}

export interface GovImpact {
  smesSupported: number;
  fundingDistributed: number;
  jobsSupported: number;
  avgEsgScore: number;
  womenLedCount: number;
  youthLedCount: number;
  governoratesReached: number;
  byGovernorate: GovernorateImpact[];
  sectorDistribution: NameCount[];
  esgTrend: TrendPoint[];
  carbonReductionTrend: TrendPoint[];
}

export type PipelineStage = "discovered" | "shortlisted" | "due_diligence" | "committee" | "negotiation" | "invested";

export interface PipelineEntry {
  id: number;
  companyId: number;
  companyName: string;
  industry: string;
  governorate: string;
  stage: PipelineStage;
  notes?: string | null;
  financialIdentityScore: number;
  esgScore: number;
  fundingReadinessScore: number;
  annualRevenue?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface PipelineStageGroup {
  stage: PipelineStage;
  entries: PipelineEntry[];
}

export interface PipelineEntryInput {
  companyId: number;
  stage?: PipelineStage;
  notes?: string;
}

export interface PipelineEntryUpdate {
  stage?: PipelineStage;
  notes?: string;
}

export interface StageValue {
  stage: PipelineStage;
  count: number;
  value: number;
}

export interface TopPick {
  companyId: number;
  name: string;
  industry: string;
  governorate: string;
  financialIdentityScore: number;
  esgScore: number;
  fundingReadinessScore: number;
  matchScore: number;
  reasons: string[];
}

export interface InvestorDashboard {
  matchedCount: number;
  pipelineValueByStage: StageValue[];
  portfolioCount: number;
  portfolioValue: number;
  avgEsgScore: number;
  topPicks: TopPick[];
}

export interface InvestorInsights {
  companyId: number;
  companyName: string;
  summary: string;
  growthSignals: string[];
  riskFlags: string[];
  dueDiligenceQuestions: string[];
  readinessAssessment: string;
}

export type AccountStatusLabel = "verified" | "pending" | "rejected" | "suspended";

export interface AdminUser {
  accountId: number;
  email: string;
  accountType: string;
  accountStatus: AccountStatusLabel;
  profileName?: string | null;
  createdAt: string;
}

export interface AccountStatusUpdate {
  status: "verify" | "suspend" | "reject" | "review";
}

export interface AuditLogEntry {
  id: number;
  accountId?: number | null;
  action: string;
  entityType: string;
  entityId?: number | null;
  detail?: string | null;
  timestamp: string;
}

export interface IdMatchRow {
  field: string;
  entered: string;
  extracted: string;
  match: boolean;
}

export interface VerificationQueueItem {
  accountId: number;
  email: string;
  accountType: string;
  profileName?: string | null;
  submittedAt: string;
  documents: Document[];
  registration?: Record<string, unknown> | null;
  ownerIdMatch?: IdMatchRow[] | null;
  officerIdMatch?: IdMatchRow[] | null;
}

export interface VerificationDecision {
  action: "approve" | "reject";
  notes?: string;
}

export interface SystemStatus {
  databaseReachable: boolean;
  startedAt: string;
  uptimeSeconds: number;
  counts: Record<string, number>;
  lastAuditEventAt?: string | null;
}

export type PageParams = {
  page?: number;
  pageSize?: number;
};

export type SmeDiscoveryParams = PageParams & {
  minScore?: number | null;
  search?: string | null;
};

export const ListOpportunitiesType = {
  loan: "loan",
  grant: "grant",
  programme: "programme",
  all: "all",
} as const;

export type ListOpportunitiesParams = {
  type?: FundingType | "all";
  companyId?: number | null;
};

export type ListApplicationsParams = {
  companyId?: number | null;
  status?: string | null;
};

export type ListDocumentsParams = {
  companyId?: number | null;
};

export type DealStatus = "awaiting_agreement" | "agreement_uploaded" | "provider_signed" | "signed" | "completed";
export type DealFundingStatus = "pending_signatures" | "awaiting_transfer" | "funds_transferred";
export type DealSignatureParty = "provider" | "sme";

export interface DealSummary {
  amount: number;
  currency: string;
  fundingType: string;
  opportunityTitle: string;
  companyName: string;
}

export interface DealProvider {
  name: string;
  description: string;
}

export interface DealSignature {
  party: DealSignatureParty;
  signerName: string;
  organization: string;
  role: string;
  signedAt: string;
}

export interface DealActivity {
  actor: string;
  activity: string;
  createdAt: string;
}

export interface DealRoom {
  applicationId: number;
  status: DealStatus;
  summary: DealSummary;
  provider: DealProvider;
  agreementUrl: string | null;
  agreementFileName: string | null;
  signatures: DealSignature[];
  activities: DealActivity[];
  fundingStatus: DealFundingStatus;
  canUploadAgreement: boolean;
  canProviderSign: boolean;
  canSmeSign: boolean;
  canComplete: boolean;
}
