import { useMutation, useQuery, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";
import { ApiError, apiDelete, apiFetch, apiGet, apiPatch, apiPost, apiPostForm, toQueryString } from "@/lib/api";
import { useRole } from "@/context/role-context";
import type {
  AppConfig,
  Application,
  ApplicationInput,
  ApplicationStats,
  ApplicationUpdate,
  CarbonAccounting,
  CarbonHistoryPoint,
  CarbonInput,
  Company,
  CompanyInput,
  CompanySummary,
  CompanyUpdate,
  CompositeRisk,
  Document,
  DocumentInput,
  DocumentUpdate,
  EsgAssessment,
  EsgBenchmark,
  EsgEstimate,
  EsgInput,
  FinancialIdentity,
  FinancialIdentityInput,
  FundingOpportunity,
  FundingOpportunityDetail,
  FundingTrendPoint,
  ListApplicationsParams,
  ListDocumentsParams,
  ListOpportunitiesParams,
  MatchedOpportunity,
  MatchExplanation,
  Notification,
  PlatformOverview,
  ScoreDistributionBucket,
  ScoreHistoryPoint,
  AccountStatusUpdate,
  AdminUser,
  AuditLogEntry,
  BankDashboard,
  BankPortfolio,
  CreditMemo,
  CreditMemoNarrative,
  DealRoom,
  FundingProgram,
  FundingProgramInput,
  GenerateProgramDescriptionInput,
  GenerateProgramDescriptionResult,
  GovDashboard,
  GovImpact,
  InvestorDashboard,
  InvestorInsights,
  PageParams,
  Paged,
  PipelineEntry,
  PipelineEntryInput,
  PipelineEntryUpdate,
  PipelineStageGroup,
  RegisterBankInput,
  RegisterFundingInstitutionInput,
  RegisterGovernmentInput,
  RegisterInvestorInput,
  RegistrationResponse,
  Extraction,
  ExtractionFieldValue,
  FinancialDataStatus,
  SmeDiscoveryItem,
  SmeDiscoveryParams,
  StartExtractionInput,
  SystemStatus,
  VerificationDecision,
  VerificationQueueItem,
} from "./types";

export * from "./types";

type QueryOptions<T> = {
  query?: Partial<UseQueryOptions<T, Error, T, readonly unknown[]>>;
};

function buildQuery<T>(
  key: readonly unknown[],
  fetcher: () => Promise<T>,
  ready: boolean,
  options?: QueryOptions<T>,
) {
  const { enabled, ...rest } = options?.query ?? {};
  return useQuery<T, Error, T, readonly unknown[]>({
    ...rest,
    queryKey: key,
    queryFn: fetcher,
    enabled: ready && (enabled ?? true),
  });
}

async function fetchAllPages<T>(path: string, extra: Record<string, string | number | null | undefined> = {}): Promise<T[]> {
  const pageSize = 100;
  const first = await apiGet<Paged<T>>(`${path}${toQueryString({ ...extra, page: 1, pageSize })}`);
  const items = [...first.items];
  const totalPages = Math.ceil(first.total / first.pageSize);
  for (let page = 2; page <= totalPages; page++) {
    const next = await apiGet<Paged<T>>(`${path}${toQueryString({ ...extra, page, pageSize })}`);
    items.push(...next.items);
  }
  return items;
}

export const getAppConfigQueryKey = () => ["config"] as const;
export function useAppConfig(options?: QueryOptions<AppConfig>) {
  return buildQuery(
    getAppConfigQueryKey(),
    () => apiGet<AppConfig>("/api/config"),
    true,
    { query: { staleTime: 5 * 60 * 1000, ...options?.query } },
  );
}

export const getListCompaniesQueryKey = () => ["companies"] as const;
export function useListCompanies(options?: QueryOptions<Company[]>) {
  return buildQuery(getListCompaniesQueryKey(), () => fetchAllPages<Company>("/api/companies"), true, options);
}

export const getMyCompanyQueryKey = () => ["companies", "me"] as const;
export function useMyCompany(options?: QueryOptions<Company>) {
  const { authenticated, role } = useRole();
  return buildQuery(
    getMyCompanyQueryKey(),
    () => apiGet<Company>("/api/companies/me"),
    authenticated && role === "sme",
    options,
  );
}

export function useMyCompanyId(): number | undefined {
  const { data } = useMyCompany();
  return data?.id;
}

export const getGetCompanyQueryKey = (id: number | undefined) => ["companies", id] as const;
export function useGetCompany(id: number | undefined, options?: QueryOptions<Company>) {
  return buildQuery(getGetCompanyQueryKey(id), () => apiGet<Company>(`/api/companies/${id}`), id != null, options);
}

export function useCreateCompany() {
  return useMutation({
    mutationFn: ({ data }: { data: CompanyInput }) => apiPost<Company>("/api/companies", data),
  });
}

export function useUpdateCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CompanyUpdate }) =>
      apiPatch<Company>(`/api/companies/${id}`, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: getGetCompanyQueryKey(variables.id) });
      queryClient.invalidateQueries({ queryKey: getMyCompanyQueryKey() });
    },
  });
}

export const getGetCompanySummaryQueryKey = (id: number | undefined) => ["companies", id, "summary"] as const;
export function useGetCompanySummary(id: number | undefined, options?: QueryOptions<CompanySummary>) {
  return buildQuery(
    getGetCompanySummaryQueryKey(id),
    () => apiGet<CompanySummary>(`/api/companies/${id}/summary`),
    id != null,
    options,
  );
}

export const getGetCompanyRiskQueryKey = (id: number | undefined) => ["companies", id, "risk"] as const;
export function useGetCompanyRisk(id: number | undefined, options?: QueryOptions<CompositeRisk>) {
  return buildQuery(
    getGetCompanyRiskQueryKey(id),
    () => apiGet<CompositeRisk>(`/api/companies/${id}/risk`),
    id != null,
    options,
  );
}

export const getGetFinancialIdentityQueryKey = (companyId: number | undefined) =>
  ["companies", companyId, "financial-identity"] as const;
export function useGetFinancialIdentity(companyId: number | undefined, options?: QueryOptions<FinancialIdentity>) {
  return buildQuery(
    getGetFinancialIdentityQueryKey(companyId),
    () => apiGet<FinancialIdentity>(`/api/companies/${companyId}/financial-identity`),
    companyId != null,
    options,
  );
}

export const getGetFinancialIdentityHistoryQueryKey = (companyId: number | undefined) =>
  ["companies", companyId, "financial-identity", "history"] as const;
export function useGetFinancialIdentityHistory(
  companyId: number | undefined,
  options?: QueryOptions<ScoreHistoryPoint[]>,
) {
  return buildQuery(
    getGetFinancialIdentityHistoryQueryKey(companyId),
    () => apiGet<ScoreHistoryPoint[]>(`/api/companies/${companyId}/financial-identity/history`),
    companyId != null,
    options,
  );
}

export const getGetEsgAssessmentQueryKey = (companyId: number | undefined) =>
  ["companies", companyId, "esg"] as const;
export function useGetEsgAssessment(companyId: number | undefined, options?: QueryOptions<EsgAssessment>) {
  return buildQuery(
    getGetEsgAssessmentQueryKey(companyId),
    () => apiGet<EsgAssessment>(`/api/companies/${companyId}/esg`),
    companyId != null,
    options,
  );
}

export const getGetEsgEstimateQueryKey = (companyId: number | undefined) => ["companies", companyId, "esg-estimate"] as const;
export function useGetEsgEstimate(companyId: number | undefined, options?: QueryOptions<EsgEstimate>) {
  return buildQuery(
    getGetEsgEstimateQueryKey(companyId),
    () => apiGet<EsgEstimate>(`/api/companies/${companyId}/esg/estimate`),
    companyId != null,
    options,
  );
}

export function useCreateEsgAssessment() {
  return useMutation({
    mutationFn: ({ companyId, data }: { companyId: number | undefined; data: EsgInput }) =>
      apiPost<EsgAssessment>(`/api/companies/${companyId}/esg`, data),
  });
}

export const getGetEsgBenchmarksQueryKey = () => ["esg", "benchmarks"] as const;
export function useGetEsgBenchmarks(options?: QueryOptions<EsgBenchmark[]>) {
  return buildQuery(getGetEsgBenchmarksQueryKey(), () => apiGet<EsgBenchmark[]>("/api/esg/benchmarks"), true, options);
}

export const getGetCarbonAccountingQueryKey = (companyId: number | undefined) =>
  ["companies", companyId, "carbon"] as const;
export function useGetCarbonAccounting(companyId: number | undefined, options?: QueryOptions<CarbonAccounting>) {
  return buildQuery(
    getGetCarbonAccountingQueryKey(companyId),
    () => apiGet<CarbonAccounting>(`/api/companies/${companyId}/carbon`),
    companyId != null,
    options,
  );
}

export function useGenerateFinancialIdentity() {
  return useMutation({
    mutationFn: ({ companyId, data }: { companyId: number | undefined; data: FinancialIdentityInput }) =>
      apiPost<FinancialIdentity>(`/api/companies/${companyId}/financial-identity`, data),
  });
}

export function useCreateCarbonAccounting() {
  return useMutation({
    mutationFn: ({ companyId, data }: { companyId: number | undefined; data: CarbonInput }) =>
      apiPost<CarbonAccounting>(`/api/companies/${companyId}/carbon`, data),
  });
}

export const getGetCarbonHistoryQueryKey = (companyId: number | undefined) =>
  ["companies", companyId, "carbon", "history"] as const;
export function useGetCarbonHistory(companyId: number | undefined, options?: QueryOptions<CarbonHistoryPoint[]>) {
  return buildQuery(
    getGetCarbonHistoryQueryKey(companyId),
    () => apiGet<CarbonHistoryPoint[]>(`/api/companies/${companyId}/carbon/history`),
    companyId != null,
    options,
  );
}

export const getListOpportunitiesQueryKey = (params?: ListOpportunitiesParams) =>
  ["funding", "opportunities", params ?? {}] as const;
export function useListOpportunities(params?: ListOpportunitiesParams, options?: QueryOptions<FundingOpportunity[]>) {
  return buildQuery(
    getListOpportunitiesQueryKey(params),
    () =>
      apiGet<FundingOpportunity[]>(
        `/api/funding/opportunities${toQueryString({
          category: params?.type && params.type !== "all" ? params.type : undefined,
        })}`,
      ),
    true,
    options,
  );
}

export const getGetOpportunityQueryKey = (id: string | undefined) => ["funding", "opportunities", id] as const;
export function useGetOpportunity(id: string | undefined, options?: QueryOptions<FundingOpportunityDetail>) {
  return buildQuery(
    getGetOpportunityQueryKey(id),
    () => apiGet<FundingOpportunityDetail>(`/api/funding/opportunities/${id}`),
    id != null,
    options,
  );
}

export const getGetMatchedOpportunitiesQueryKey = (companyId: number | undefined) =>
  ["funding", "matched-opportunities", companyId] as const;
export function useGetMatchedOpportunities(companyId: number | undefined, options?: QueryOptions<MatchedOpportunity[]>) {
  return buildQuery(
    getGetMatchedOpportunitiesQueryKey(companyId),
    () => apiGet<MatchedOpportunity[]>(`/api/funding/matched-opportunities${toQueryString({ companyId })}`),
    companyId != null,
    options,
  );
}

export const getGetMatchExplanationQueryKey = (opportunityId: string | undefined) =>
  ["funding", "match-explanation", opportunityId] as const;
export function useGetMatchExplanation(opportunityId: string | undefined, options?: QueryOptions<MatchExplanation>) {
  return buildQuery(
    getGetMatchExplanationQueryKey(opportunityId),
    () => apiGet<MatchExplanation>(`/api/funding/matched-opportunities/${opportunityId}/explanation`),
    opportunityId != null,
    options,
  );
}

export const getListApplicationsQueryKey = (params?: ListApplicationsParams) =>
  ["applications", params ?? {}] as const;
export function useListApplications(params?: ListApplicationsParams, options?: QueryOptions<Application[]>) {
  return buildQuery(
    getListApplicationsQueryKey(params),
    () => fetchAllPages<Application>("/api/applications", { companyId: params?.companyId, status: params?.status }),
    true,
    options,
  );
}

export function useCreateApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ data }: { data: ApplicationInput }) => apiPost<Application>("/api/applications", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: getGovDashboardQueryKey() });
      queryClient.invalidateQueries({ queryKey: getBankDashboardQueryKey() });
    },
  });
}

export const getGetApplicationQueryKey = (id: number | undefined) => ["applications", id] as const;
export function useGetApplication(id: number | undefined, options?: QueryOptions<Application>) {
  return buildQuery(getGetApplicationQueryKey(id), () => apiGet<Application>(`/api/applications/${id}`), id != null, options);
}

export function useUpdateApplication() {
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ApplicationUpdate }) =>
      apiPatch<Application>(`/api/applications/${id}`, data),
  });
}

export const getGetApplicationStatsQueryKey = () => ["applications", "stats"] as const;
export function useGetApplicationStats(options?: QueryOptions<ApplicationStats>) {
  return buildQuery(
    getGetApplicationStatsQueryKey(),
    () => apiGet<ApplicationStats>("/api/applications/stats"),
    true,
    options,
  );
}

export const getListDocumentsQueryKey = (params?: ListDocumentsParams) => ["documents", params ?? {}] as const;
export function useListDocuments(params?: ListDocumentsParams, options?: QueryOptions<Document[]>) {
  return buildQuery(
    getListDocumentsQueryKey(params),
    () => fetchAllPages<Document>("/api/documents", { companyId: params?.companyId }),
    true,
    options,
  );
}

export function useCreateDocument() {
  return useMutation({
    mutationFn: ({ data }: { data: DocumentInput }) => {
      const form = new FormData();
      form.append("File", data.file);
      form.append("Name", data.name);
      form.append("Type", data.type);
      form.append("CompanyId", String(data.companyId));
      return apiFetch<Document>("/api/documents", { method: "POST", body: form });
    },
  });
}

export function useUpdateDocument() {
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: DocumentUpdate }) => apiPatch<Document>(`/api/documents/${id}`, data),
  });
}

export function useDeleteDocument() {
  return useMutation({
    mutationFn: ({ id }: { id: number }) => apiDelete<void>(`/api/documents/${id}`),
  });
}

export const getExtractionQueryKey = (documentId: number) => ["documents", documentId, "extraction"] as const;
export function useGetExtraction(documentId: number, options?: QueryOptions<Extraction>) {
  return buildQuery(
    getExtractionQueryKey(documentId),
    () => apiGet<Extraction>(`/api/documents/${documentId}/extraction`),
    documentId > 0,
    options,
  );
}

export function useStartExtraction() {
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data?: StartExtractionInput }) =>
      apiPost<Extraction>(`/api/documents/${id}/extract`, data ?? {}),
  });
}

export function useConfirmExtraction() {
  return useMutation({
    mutationFn: ({ id, fields }: { id: number; fields: Record<string, ExtractionFieldValue> }) =>
      apiPost<Extraction>(`/api/documents/${id}/extraction/confirm`, { fields }),
  });
}

export const getFinancialDataStatusQueryKey = (companyId: number) => ["companies", companyId, "financial-data-status"] as const;
export function useFinancialDataStatus(companyId: number, options?: QueryOptions<FinancialDataStatus>) {
  return buildQuery(
    getFinancialDataStatusQueryKey(companyId),
    () => apiGet<FinancialDataStatus>(`/api/companies/${companyId}/financial-data-status`),
    companyId > 0,
    options,
  );
}

export function useGenerateFromDocuments() {
  return useMutation({
    mutationFn: ({ companyId }: { companyId: number }) =>
      apiPost<FinancialIdentity>(`/api/companies/${companyId}/financial-identity/from-documents`, {}),
  });
}

export const getGetPlatformOverviewQueryKey = () => ["analytics", "platform-overview"] as const;
export function useGetPlatformOverview(options?: QueryOptions<PlatformOverview>) {
  return buildQuery(
    getGetPlatformOverviewQueryKey(),
    () => apiGet<PlatformOverview>("/api/analytics/platform-overview"),
    true,
    options,
  );
}

export const getGetFundingTrendsQueryKey = () => ["analytics", "funding-trends"] as const;
export function useGetFundingTrends(options?: QueryOptions<FundingTrendPoint[]>) {
  return buildQuery(
    getGetFundingTrendsQueryKey(),
    () => apiGet<FundingTrendPoint[]>("/api/analytics/funding-trends"),
    true,
    options,
  );
}

export const getGetScoreDistributionQueryKey = () => ["analytics", "score-distribution"] as const;
export function useGetScoreDistribution(options?: QueryOptions<ScoreDistributionBucket[]>) {
  return buildQuery(
    getGetScoreDistributionQueryKey(),
    () => apiGet<ScoreDistributionBucket[]>("/api/analytics/score-distribution"),
    true,
    options,
  );
}

export const getListNotificationsQueryKey = () => ["notifications"] as const;
export function useListNotifications(options?: QueryOptions<Notification[]>) {
  const { authenticated } = useRole();
  return buildQuery(
    getListNotificationsQueryKey(),
    () => apiGet<Notification[]>("/api/notifications"),
    authenticated,
    options,
  );
}

export function useMarkNotificationRead() {
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { read: boolean } }) =>
      apiPatch<Notification>(`/api/notifications/${id}/read`, data),
  });
}

export const getBankDashboardQueryKey = () => ["bank", "dashboard"] as const;
export function useBankDashboard(options?: QueryOptions<BankDashboard>) {
  const { authenticated, role } = useRole();
  return buildQuery(
    getBankDashboardQueryKey(),
    () => apiGet<BankDashboard>("/api/bank/dashboard"),
    authenticated && (role === "bank" || role === "admin"),
    options,
  );
}

export const getSmeDiscoveryQueryKey = (params?: SmeDiscoveryParams) => ["bank", "sme-discovery", params ?? {}] as const;
export function useSmeDiscovery(params?: SmeDiscoveryParams, options?: QueryOptions<Paged<SmeDiscoveryItem>>) {
  const { authenticated, role } = useRole();
  return buildQuery(
    getSmeDiscoveryQueryKey(params),
    () =>
      apiGet<Paged<SmeDiscoveryItem>>(
        `/api/bank/sme-discovery${toQueryString({
          minScore: params?.minScore,
          search: params?.search,
          page: params?.page,
          pageSize: params?.pageSize,
        })}`,
      ),
    authenticated && role === "bank",
    options,
  );
}

export const getBankPortfolioQueryKey = () => ["bank", "portfolio"] as const;
export function useBankPortfolio(options?: QueryOptions<BankPortfolio>) {
  const { authenticated, role } = useRole();
  return buildQuery(
    getBankPortfolioQueryKey(),
    () => apiGet<BankPortfolio>("/api/bank/portfolio"),
    authenticated && (role === "bank" || role === "admin"),
    options,
  );
}

export const getCreditMemoQueryKey = (applicationId: number | undefined) => ["bank", "credit-memo", applicationId] as const;
export function useCreditMemo(applicationId: number | undefined, options?: QueryOptions<CreditMemo>) {
  const { authenticated } = useRole();
  return buildQuery(
    getCreditMemoQueryKey(applicationId),
    () => apiGet<CreditMemo>(`/api/bank/credit-memo/${applicationId}`),
    authenticated && applicationId != null,
    options,
  );
}

export function useGenerateCreditMemoNarrative() {
  return useMutation({
    mutationFn: ({ applicationId }: { applicationId: number }) =>
      apiPost<CreditMemoNarrative>(`/api/bank/credit-memo/${applicationId}/narrative`, {}),
  });
}

export const getGovProgramsQueryKey = (params?: PageParams) => ["gov", "programs", params ?? {}] as const;
export function useGovPrograms(params?: PageParams, options?: QueryOptions<Paged<FundingProgram>>) {
  const { authenticated, role } = useRole();
  return buildQuery(
    getGovProgramsQueryKey(params),
    () => apiGet<Paged<FundingProgram>>(`/api/gov/programs${toQueryString({ page: params?.page, pageSize: params?.pageSize })}`),
    authenticated && (role === "gov" || role === "admin"),
    options,
  );
}

export const getGovProgramQueryKey = (id: number | undefined) => ["gov", "programs", id] as const;
export function useGovProgram(id: number | undefined, options?: QueryOptions<FundingProgram>) {
  const { authenticated } = useRole();
  return buildQuery(
    getGovProgramQueryKey(id),
    () => apiGet<FundingProgram>(`/api/gov/programs/${id}`),
    authenticated && id != null,
    options,
  );
}

export function useCreateGovProgram() {
  return useMutation({
    mutationFn: ({ data }: { data: FundingProgramInput }) => apiPost<FundingProgram>("/api/gov/programs", data),
  });
}

export function useUpdateGovProgram() {
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: FundingProgramInput }) =>
      apiFetch<FundingProgram>(`/api/gov/programs/${id}`, { method: "PATCH", body: govProgramFormData(data) }),
  });
}

function govProgramFormData(data: FundingProgramInput, document?: File | null): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue;
    form.append(key.charAt(0).toUpperCase() + key.slice(1), String(value));
  }
  if (document) form.append("ProgramDetailsDocument", document);
  return form;
}

export function useCreateGovProgramWithDoc() {
  return useMutation({
    mutationFn: ({ data, document }: { data: FundingProgramInput; document?: File | null }) =>
      apiPostForm<FundingProgram>("/api/gov/programs", govProgramFormData(data, document)),
  });
}

export function useUpdateGovProgramWithDoc() {
  return useMutation({
    mutationFn: ({ id, data, document }: { id: number; data: FundingProgramInput; document?: File | null }) =>
      apiFetch<FundingProgram>(`/api/gov/programs/${id}`, { method: "PATCH", body: govProgramFormData(data, document) }),
  });
}

export function useGenerateProgramDescription() {
  return useMutation({
    mutationFn: ({ data }: { data: GenerateProgramDescriptionInput }) =>
      apiPost<GenerateProgramDescriptionResult>("/api/gov/programs/generate-description", data),
  });
}

export const getGovDashboardQueryKey = () => ["gov", "dashboard"] as const;
export function useGovDashboard(options?: QueryOptions<GovDashboard>) {
  const { authenticated, role } = useRole();
  return buildQuery(
    getGovDashboardQueryKey(),
    () => apiGet<GovDashboard>("/api/gov/dashboard"),
    authenticated && (role === "gov" || role === "admin"),
    options,
  );
}

export const getGovImpactQueryKey = () => ["gov", "impact"] as const;
export function useGovImpact(options?: QueryOptions<GovImpact>) {
  const { authenticated, role } = useRole();
  return buildQuery(
    getGovImpactQueryKey(),
    () => apiGet<GovImpact>("/api/gov/impact"),
    authenticated && (role === "gov" || role === "admin"),
    options,
  );
}

export const getInvestorPipelineQueryKey = () => ["investor", "pipeline"] as const;
export function useInvestorPipeline(options?: QueryOptions<PipelineStageGroup[]>) {
  const { authenticated, role } = useRole();
  return buildQuery(
    getInvestorPipelineQueryKey(),
    () => apiGet<PipelineStageGroup[]>("/api/investor/pipeline"),
    authenticated && role === "investor",
    options,
  );
}

export function useAddPipelineEntry() {
  return useMutation({
    mutationFn: ({ data }: { data: PipelineEntryInput }) => apiPost<PipelineEntry>("/api/investor/pipeline", data),
  });
}

export function useUpdatePipelineEntry() {
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: PipelineEntryUpdate }) =>
      apiPatch<PipelineEntry>(`/api/investor/pipeline/${id}`, data),
  });
}

export function useDeletePipelineEntry() {
  return useMutation({
    mutationFn: ({ id }: { id: number }) => apiDelete<void>(`/api/investor/pipeline/${id}`),
  });
}

export const getInvestorDashboardQueryKey = () => ["investor", "dashboard"] as const;
export function useInvestorDashboard(options?: QueryOptions<InvestorDashboard>) {
  const { authenticated, role } = useRole();
  return buildQuery(
    getInvestorDashboardQueryKey(),
    () => apiGet<InvestorDashboard>("/api/investor/dashboard"),
    authenticated && (role === "investor" || role === "admin"),
    options,
  );
}

export const getInvestorInsightsQueryKey = (companyId: number | undefined) => ["investor", "insights", companyId] as const;
export function useInvestorInsights(companyId: number | undefined, options?: QueryOptions<InvestorInsights>) {
  const { authenticated } = useRole();
  return buildQuery(
    getInvestorInsightsQueryKey(companyId),
    () => apiGet<InvestorInsights>(`/api/investor/insights/${companyId}`),
    authenticated && companyId != null,
    options,
  );
}

export const getAdminUsersQueryKey = (params?: PageParams) => ["admin", "users", params ?? {}] as const;
export function useAdminUsers(params?: PageParams, options?: QueryOptions<Paged<AdminUser>>) {
  const { authenticated, role } = useRole();
  return buildQuery(
    getAdminUsersQueryKey(params),
    () => apiGet<Paged<AdminUser>>(`/api/admin/users${toQueryString({ page: params?.page, pageSize: params?.pageSize })}`),
    authenticated && role === "admin",
    options,
  );
}

export function useUpdateAccountStatus() {
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: AccountStatusUpdate }) =>
      apiPatch<AdminUser>(`/api/admin/users/${id}/status`, data),
  });
}

export const getVerificationQueueQueryKey = () => ["admin", "verification-queue"] as const;
export function useVerificationQueue(options?: QueryOptions<VerificationQueueItem[]>) {
  const { authenticated, role } = useRole();
  return buildQuery(
    getVerificationQueueQueryKey(),
    () => apiGet<VerificationQueueItem[]>("/api/admin/verification-queue"),
    authenticated && role === "admin",
    options,
  );
}

export function useDecideVerification() {
  return useMutation({
    mutationFn: ({ accountId, data }: { accountId: number; data: VerificationDecision }) =>
      apiPatch<AdminUser>(`/api/admin/verification/${accountId}`, data),
  });
}

export const getAdminAuditQueryKey = (params?: PageParams) => ["admin", "audit", params ?? {}] as const;
export function useAdminAudit(params?: PageParams, options?: QueryOptions<Paged<AuditLogEntry>>) {
  const { authenticated, role } = useRole();
  return buildQuery(
    getAdminAuditQueryKey(params),
    () => apiGet<Paged<AuditLogEntry>>(`/api/admin/audit${toQueryString({ page: params?.page, pageSize: params?.pageSize })}`),
    authenticated && role === "admin",
    options,
  );
}

export const getAdminSystemQueryKey = () => ["admin", "system"] as const;
export function useAdminSystem(options?: QueryOptions<SystemStatus>) {
  const { authenticated, role } = useRole();
  return buildQuery(
    getAdminSystemQueryKey(),
    () => apiGet<SystemStatus>("/api/admin/system"),
    authenticated && role === "admin",
    options,
  );
}

export const getDealRoomQueryKey = (applicationId: number | undefined) => ["deals", applicationId] as const;
export function useGetDealRoom(applicationId: number | undefined, options?: QueryOptions<DealRoom>) {
  const { authenticated } = useRole();
  return buildQuery(
    getDealRoomQueryKey(applicationId),
    () => apiGet<DealRoom>(`/api/deals/${applicationId}`),
    authenticated && applicationId != null,
    {
      query: {
        retry: (failureCount, error) =>
          !(error instanceof ApiError && error.status >= 400 && error.status < 500) && failureCount < 3,
        ...options?.query,
      },
    },
  );
}

export function useUploadAgreement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ applicationId, file }: { applicationId: number; file: File }) => {
      const form = new FormData();
      form.append("File", file);
      return apiPostForm<DealRoom>(`/api/deals/${applicationId}/agreement`, form);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: getDealRoomQueryKey(variables.applicationId) });
    },
  });
}

export function useSignDeal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ applicationId }: { applicationId: number }) =>
      apiPost<DealRoom>(`/api/deals/${applicationId}/sign`, {}),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: getDealRoomQueryKey(variables.applicationId) });
    },
  });
}

export function useCompleteDeal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ applicationId }: { applicationId: number }) =>
      apiPost<DealRoom>(`/api/deals/${applicationId}/complete`, {}),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: getDealRoomQueryKey(variables.applicationId) });
      queryClient.invalidateQueries({ queryKey: getGetApplicationQueryKey(variables.applicationId) });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: getGovDashboardQueryKey() });
      queryClient.invalidateQueries({ queryKey: getBankDashboardQueryKey() });
    },
  });
}

export function registerBank(data: RegisterBankInput): Promise<RegistrationResponse> {
  const form = new FormData();
  form.append("InstitutionName", data.institutionName);
  form.append("License", data.license);
  form.append("Email", data.email);
  form.append("Password", data.password);
  if (data.commercialRegisterDocument) {
    form.append("CommercialRegisterDocument", data.commercialRegisterDocument);
  }
  return apiFetch<RegistrationResponse>("/api/Auth/register/bank", { method: "POST", body: form });
}

export function registerInvestor(data: RegisterInvestorInput): Promise<RegistrationResponse> {
  return apiPost<RegistrationResponse>("/api/Auth/register/investor", data);
}

export function registerGovernment(data: RegisterGovernmentInput): Promise<RegistrationResponse> {
  const form = new FormData();
  form.append("OrganizationName", data.organizationName);
  form.append("Department", data.department);
  form.append("Email", data.email);
  form.append("PhoneNumber", data.phoneNumber);
  form.append("Address", data.address);
  if (data.governorate) form.append("Governorate", data.governorate);
  form.append("OfficerName", data.officerName);
  form.append("JobTitle", data.jobTitle);
  form.append("OfficerNationalId", data.officerNationalId);
  form.append("OfficerEmail", data.officerEmail);
  form.append("MobileNumber", data.mobileNumber);
  form.append("Password", data.password);
  if (data.commercialRegisterDocument) form.append("CommercialRegisterDocument", data.commercialRegisterDocument);
  if (data.employeeIdDocument) form.append("EmployeeIdDocument", data.employeeIdDocument);
  if (data.assignmentLetterDocument) form.append("AssignmentLetterDocument", data.assignmentLetterDocument);
  return apiFetch<RegistrationResponse>("/api/Auth/register/government", { method: "POST", body: form });
}

export function registerFundingInstitution(data: RegisterFundingInstitutionInput): Promise<RegistrationResponse> {
  return apiPost<RegistrationResponse>("/api/Auth/register/funding-institution", data);
}
