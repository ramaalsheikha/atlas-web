import { useState } from "react";
import { useRoute, Link } from "wouter";
import {
  useGetCompany, getGetCompanyQueryKey,
  useUpdateCompany,
  useGetFinancialIdentity, getGetFinancialIdentityQueryKey,
  useGetFinancialIdentityHistory, getGetFinancialIdentityHistoryQueryKey,
  useGetEsgAssessment, getGetEsgAssessmentQueryKey,
  useGetEsgEstimate, getGetEsgEstimateQueryKey,
  useGetCarbonAccounting, getGetCarbonAccountingQueryKey,
  useGetCarbonHistory, getGetCarbonHistoryQueryKey,
} from "@/api";
import type { CompanyUpdate } from "@/api/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, Cell
} from "recharts";
import { ArrowLeft, Building2, TrendingUp, Leaf, Shield, Target, UserCircle, Check } from "lucide-react";
import FinancialForm, { type FinancialFormInitial } from "@/components/financial-form";
import FinancialCompletenessCard from "@/components/financial-completeness-card";
import FinancialIdentityDownload from "@/components/financial-identity-download";
import { useI18n } from "@/lib/i18n";
import { useRole } from "@/context/role-context";

function ScoreRing({ score, label, color }: { score: number; label: string; color: string }) {
  const pct = Math.min(100, Math.max(0, score));
  const radius = 36;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r={radius} fill="none" stroke="var(--border)" strokeWidth="8" />
          <circle cx="48" cy="48" r={radius} fill="none" stroke={color} strokeWidth="8"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold tabular-nums" style={{ color }}>{score.toFixed(0)}</span>
        </div>
      </div>
      <span className="text-xs text-muted-foreground text-center">{label}</span>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
      <span className="text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
      <span className="text-sm font-medium">{value ?? "—"}</span>
    </div>
  );
}

function EditableInfoRow({
  label, value, placeholder, type = "text", saving, onSave,
}: {
  label: string;
  value: string;
  placeholder?: string;
  type?: "text" | "number";
  saving: boolean;
  onSave: (next: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const dirty = draft.trim() !== value.trim();
  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-border/50 last:border-0">
      <span className="text-xs text-muted-foreground uppercase tracking-wider flex-shrink-0">{label}</span>
      <div className="flex items-center gap-2 min-w-0">
        <input
          type={type}
          value={draft}
          placeholder={placeholder}
          onChange={e => setDraft(e.target.value)}
          className="w-40 sm:w-56 rounded-md border border-input bg-card px-2.5 py-1.5 text-sm text-right outline-none focus:ring-2 focus:ring-ring transition-all"
        />
        {dirty && (
          <Button size="sm" variant="outline" className="h-8 gap-1 px-2.5" disabled={saving} onClick={() => onSave(draft.trim())}>
            <Check className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
}

export default function CompanyDetail() {
  const { lang } = useI18n();
  const { role } = useRole();
  const [, params] = useRoute("/companies/:id");
  const companyId = parseInt(params?.id ?? "0", 10);
  const [showFinancialForm, setShowFinancialForm] = useState(false);
  const [financialFormInitial, setFinancialFormInitial] = useState<FinancialFormInitial | undefined>(undefined);
  const canEdit = role === "sme";

  const { data: company, isLoading: companyLoading } = useGetCompany(companyId, {
    query: { enabled: !!companyId, queryKey: getGetCompanyQueryKey(companyId) }
  });
  const updateCompany = useUpdateCompany();

  const saveField = (data: CompanyUpdate) => updateCompany.mutate({ id: companyId, data });
  const { data: fi } = useGetFinancialIdentity(companyId, {
    query: { enabled: !!companyId, queryKey: getGetFinancialIdentityQueryKey(companyId) }
  });
  const { data: fiHistory } = useGetFinancialIdentityHistory(companyId, {
    query: { enabled: !!companyId, queryKey: getGetFinancialIdentityHistoryQueryKey(companyId) }
  });
  const { data: esg } = useGetEsgAssessment(companyId, {
    query: { enabled: !!companyId, queryKey: getGetEsgAssessmentQueryKey(companyId) }
  });
  const { data: esgEstimate } = useGetEsgEstimate(companyId, {
    query: { enabled: !!companyId, queryKey: getGetEsgEstimateQueryKey(companyId) }
  });
  const { data: carbon } = useGetCarbonAccounting(companyId, {
    query: { enabled: !!companyId, queryKey: getGetCarbonAccountingQueryKey(companyId) }
  });
  const { data: carbonHistory } = useGetCarbonHistory(companyId, {
    query: { enabled: !!companyId, queryKey: getGetCarbonHistoryQueryKey(companyId) }
  });

  if (companyLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Building2 className="w-12 h-12 text-muted-foreground mb-4 opacity-30" />
        <h2 className="text-lg font-medium">Company not found</h2>
        <Link href="/companies" className="text-primary text-sm mt-2">Back to companies</Link>
      </div>
    );
  }

  const esgRadarData = esg ? [
    { subject: "Environmental", value: esg.environmentalScore },
    { subject: "Social", value: esg.socialScore },
    { subject: "Governance", value: esg.governanceScore },
  ] : [];

  const carbonScopeData = carbon ? [
    { name: "Scope 1", value: carbon.scope1Emissions, color: "#C0392B" },
    { name: "Scope 2", value: carbon.scope2Emissions, color: "#8A6D28" },
    { name: "Scope 3", value: carbon.scope3Emissions, color: "#C9A24B" },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/companies">
            <button className="p-1.5 rounded-md hover:bg-muted transition-colors">
              <ArrowLeft className="w-4 h-4 text-muted-foreground" />
            </button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <span className="text-sm font-bold text-primary">{company.name.charAt(0)}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl font-bold tracking-tight">{company.name}</h1>
                {esgEstimate && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                    title={esgEstimate.basedOnAssessment
                      ? (lang === "ar" ? "من تقييم ESG الكامل" : "From full ESG assessment")
                      : (lang === "ar" ? "تقدير استرشادي من القطاع والإيرادات وعدد الموظفين" : "Indicative estimate from sector, revenue and employees")}
                  >
                    <Leaf className="w-3 h-3" />
                    ESG {esgEstimate.indicativeGrade}
                    {!esgEstimate.basedOnAssessment && <span className="opacity-70">{lang === "ar" ? "· استرشادي" : "· est."}</span>}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">{company.industry} · {company.country}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <FinancialIdentityDownload companyId={companyId} />
          {role === "sme" && (
            <Link href="/sme/owner-profile">
              <Button size="sm" variant="outline" className="gap-1.5">
                <UserCircle className="w-4 h-4 text-primary" />
                Owner Profile
              </Button>
            </Link>
          )}
          {role === "sme" && (
            <Link href="/sme/applications?tab=matches">
              <Button size="sm" variant="outline" className="gap-1.5">
                <Target className="w-4 h-4 text-primary" />
                Find Funding
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 flex flex-col items-center gap-2">
          {fi ? (
            <ScoreRing score={fi.overallScore} label="Financial Identity" color="#0F5132" />
          ) : <div className="text-muted-foreground text-sm py-6">No data</div>}
        </Card>
        <Card className="p-4 flex flex-col items-center gap-2">
          {esg ? (
            <ScoreRing score={esg.overallScore} label="ESG" color="#2A2E37" />
          ) : esgEstimate ? (
            <ScoreRing
              score={esgEstimate.indicativeScore}
              label={lang === "ar" ? "ESG (استرشادي)" : "ESG (indicative)"}
              color="#2A2E37"
            />
          ) : <div className="text-muted-foreground text-sm py-6">No data</div>}
        </Card>
        <Card className="p-4 flex flex-col items-center gap-2">
          {fi ? (
            <ScoreRing score={fi.creditScore} label="Credit" color="#0A0C10" />
          ) : <div className="text-muted-foreground text-sm py-6">No data</div>}
        </Card>
        <Card className="p-4 flex flex-col items-center gap-2">
          {carbon ? (
            <div className="flex flex-col items-center gap-2 py-2">
              <span className="text-3xl font-bold tabular-nums text-amber-400">{carbon.totalEmissions.toFixed(0)}</span>
              <span className="text-xs text-muted-foreground">tCO₂e Carbon Footprint</span>
              <div className="flex items-center gap-1">
                <div className="w-full bg-muted rounded-full h-1.5 w-24">
                  <div className="bg-amber-400 h-1.5 rounded-full" style={{ width: `${carbon.netZeroProgress}%` }} />
                </div>
                <span className="text-xs text-muted-foreground">{carbon.netZeroProgress.toFixed(0)}%</span>
              </div>
            </div>
          ) : esgEstimate ? (
            <div className="flex flex-col items-center gap-2 py-2">
              <span className="text-3xl font-bold tabular-nums text-amber-400">{esgEstimate.totalTons.toFixed(0)}</span>
              <span className="text-xs text-muted-foreground">tCO₂e Carbon Footprint</span>
              <span className="text-[10px] text-muted-foreground/70">{lang === "ar" ? "تقدير استرشادي" : "Indicative estimate"}</span>
            </div>
          ) : <div className="text-muted-foreground text-sm py-6">No data</div>}
        </Card>
      </div>

      <Tabs defaultValue="profile">
        <TabsList className="bg-muted/50 border border-border">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="financial">Financial Identity</TabsTrigger>
          <TabsTrigger value="esg">ESG Assessment</TabsTrigger>
          <TabsTrigger value="carbon">Carbon</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">About</CardTitle>
              <CardDescription>{company.description || (lang === "ar" ? "لا يوجد وصف للشركة بعد" : "No company description yet")}</CardDescription>
            </CardHeader>
            <CardContent>
              <InfoRow label="Registration" value={company.registrationNumber} />
              <InfoRow label="Governorate" value={company.governorate} />
              <InfoRow label="Business Sector" value={company.sector ?? company.industry} />
              <InfoRow label="Country" value={company.country} />
              <InfoRow label="Founded" value={company.foundedYear} />
              <InfoRow label="Annual Revenue" value={company.annualRevenue ? `$${(company.annualRevenue as number / 1000000).toFixed(1)}M` : null} />
              <InfoRow label="Status" value={company.status} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Company Details</CardTitle></CardHeader>
            <CardContent>
              {canEdit ? (
                <>
                  <EditableInfoRow
                    label="Employees"
                    type="number"
                    value={company.employeeCount != null ? String(company.employeeCount) : ""}
                    placeholder="0"
                    saving={updateCompany.isPending}
                    onSave={next => saveField({ employeeCount: next === "" ? undefined : Number(next) })}
                  />
                  <EditableInfoRow
                    label="Website"
                    value={company.website ?? ""}
                    placeholder="https://example.com"
                    saving={updateCompany.isPending}
                    onSave={next => saveField({ website: next })}
                  />
                </>
              ) : (
                <>
                  <InfoRow label="Employees" value={company.employeeCount?.toLocaleString()} />
                  <InfoRow label="Website" value={company.website} />
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="mt-4">
          <FinancialCompletenessCard
            companyId={companyId}
            onEditBeforeGenerate={status => {
              setFinancialFormInitial({
                revenue: status.revenue.value,
                netProfit: status.netProfit.value,
                totalAssets: status.totalAssets.value,
                totalLiabilities: status.totalLiabilities.value,
                cashFlow: status.cashFlow.value,
                currentAssets: status.currentAssets.value,
                currentLiabilities: status.currentLiabilities.value,
              });
              setShowFinancialForm(true);
            }}
          />
          {!fi ? (
            <Card className="flex items-center justify-center py-16">
              <div className="text-center text-muted-foreground">
                <TrendingUp className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p>{lang === "ar" ? "لم تُولَّد الهوية المالية بعد" : "No financial identity generated yet"}</p>
                <p className="text-xs mt-1">
                  {lang === "ar" ? "أدخل أرقامك المالية لحساب درجاتك" : "Enter your financials to compute your scores"}
                </p>
              </div>
            </Card>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Credit", value: fi.creditScore },
                  { label: "Liquidity", value: fi.liquidityScore },
                  { label: "Solvency", value: fi.solvencyScore },
                  { label: "Profitability", value: fi.profitabilityScore },
                ].map(({ label, value }) => (
                  <Card key={label} className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">{label}</p>
                    <p className={`text-2xl font-bold tabular-nums ${value >= 70 ? "text-emerald-400" : value >= 40 ? "text-amber-400" : "text-red-400"}`}>
                      {value.toFixed(1)}
                    </p>
                  </Card>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader><CardTitle className="text-sm">Financial Metrics</CardTitle></CardHeader>
                  <CardContent>
                    <InfoRow label="Revenue" value={fi.revenue ? `$${(fi.revenue / 1000000).toFixed(2)}M` : null} />
                    <InfoRow label="Net Profit" value={fi.netProfit ? `$${(fi.netProfit / 1000000).toFixed(2)}M` : null} />
                    <InfoRow label="Total Assets" value={fi.totalAssets ? `$${(fi.totalAssets / 1000000).toFixed(2)}M` : null} />
                    <InfoRow label="Total Liabilities" value={fi.totalLiabilities ? `$${(fi.totalLiabilities / 1000000).toFixed(2)}M` : null} />
                    <InfoRow label="Cash Flow" value={fi.cashFlow ? `$${(fi.cashFlow / 1000000).toFixed(2)}M` : null} />
                    <InfoRow label="Debt Ratio" value={fi.debtRatio ? `${(fi.debtRatio * 100).toFixed(1)}%` : null} />
                    <InfoRow label="Current Ratio" value={fi.currentRatio ? fi.currentRatio.toFixed(2) : null} />
                    <InfoRow label="Funding Readiness" value={fi.fundingReadiness} />
                  </CardContent>
                </Card>
                {fiHistory && fiHistory.length > 0 && (
                  <Card>
                    <CardHeader><CardTitle className="text-sm">History</CardTitle></CardHeader>
                    <CardContent className="h-[240px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={fiHistory} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                          <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                          <YAxis domain={[0, 100]} stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                          <RechartsTooltip contentStyle={{ backgroundColor: 'var(--popover)', borderColor: 'var(--border)', borderRadius: '8px' }} />
                          <Line type="monotone" dataKey="overallScore" stroke="#0F5132" strokeWidth={2} dot={{ r: 3 }} name="Overall" />
                          <Line type="monotone" dataKey="creditScore" stroke="#0A0C10" strokeWidth={2} dot={{ r: 3 }} name="Credit" />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}
              </div>
              {(fi.aiInsights || fi.aiInsightsAr) && (
                <Card className="border-primary/20 bg-primary/5">
                  <CardHeader>
                    <CardTitle className="text-sm text-primary">
                      {lang === "ar" ? "تحليل الذكاء الاصطناعي" : "AI Insights"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {lang === "ar" && fi.aiInsightsAr ? fi.aiInsightsAr : fi.aiInsights}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="esg" className="mt-4">
          {!esg ? (
            <div className="space-y-4">
              {esgEstimate && !esgEstimate.basedOnAssessment && (
                <Card className="border-emerald-500/20 bg-emerald-500/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Leaf className="w-4 h-4 text-emerald-500" />
                      {lang === "ar" ? "تقدير ESG استرشادي" : "Indicative ESG Estimate"}
                    </CardTitle>
                    <CardDescription>
                      {lang === "ar"
                        ? "محسوب من القطاع والإيرادات وعدد الموظفين — أكمل تقييم ESG للحصول على درجة معتمدة"
                        : "Computed from sector, revenue and employee count — run the full assessment for a confirmed rating"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">{lang === "ar" ? "الدرجة" : "Grade"}</p>
                      <p className="text-2xl font-bold text-emerald-500">{esgEstimate.indicativeGrade}</p>
                      <p className="text-xs text-muted-foreground">{esgEstimate.indicativeScore}/100</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Scope 1</p>
                      <p className="text-lg font-semibold tabular-nums">{esgEstimate.scope1Tons}</p>
                      <p className="text-xs text-muted-foreground">tCO₂e</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Scope 2</p>
                      <p className="text-lg font-semibold tabular-nums">{esgEstimate.scope2Tons}</p>
                      <p className="text-xs text-muted-foreground">tCO₂e</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Scope 3</p>
                      <p className="text-lg font-semibold tabular-nums">{esgEstimate.scope3Tons}</p>
                      <p className="text-xs text-muted-foreground">tCO₂e</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{lang === "ar" ? "الإجمالي" : "Total"}</p>
                      <p className="text-lg font-semibold tabular-nums">{esgEstimate.totalTons}</p>
                      <p className="text-xs text-muted-foreground">tCO₂e / {lang === "ar" ? "سنة" : "yr"}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
              <Card className="flex items-center justify-center py-16">
                <div className="text-center text-muted-foreground">
                  <Leaf className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p>No ESG assessment available</p>
                  <p className="text-xs mt-1">
                    {lang === "ar"
                      ? "يُحتسب تقييم ESG تلقائياً من مستندات التحقق المرفوعة"
                      : "ESG is computed automatically from your uploaded verification documents"}
                  </p>
                </div>
              </Card>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">E/S/G Breakdown</CardTitle>
                    <CardDescription>Performance across three pillars</CardDescription>
                  </CardHeader>
                  <CardContent className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={esgRadarData}>
                        <PolarGrid stroke="var(--border)" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                        <Radar name="ESG" dataKey="value" stroke="#2A2E37" fill="#2A2E37" fillOpacity={0.2} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">ESG Metrics</CardTitle>
                    <CardDescription>Rating: <span className="font-bold text-teal-400">{esg.rating}</span> · Percentile: {esg.industryPercentile != null ? `${esg.industryPercentile.toFixed(0)}th` : "insufficient peer observations"}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <InfoRow label="Environmental" value={esg.environmentalScore.toFixed(1)} />
                    <InfoRow label="Social" value={esg.socialScore.toFixed(1)} />
                    <InfoRow label="Governance" value={esg.governanceScore.toFixed(1)} />
                    <InfoRow label="Renewable Energy" value={esg.renewableEnergyPct ? `${esg.renewableEnergyPct}%` : null} />
                    <InfoRow label="Waste Recycling" value={esg.wasteRecyclingPct ? `${esg.wasteRecyclingPct}%` : null} />
                    <InfoRow label="Employee Diversity" value={esg.employeeDiversityPct ? `${esg.employeeDiversityPct}%` : null} />
                    <InfoRow label="Board Independence" value={esg.boardIndependencePct ? `${esg.boardIndependencePct}%` : null} />
                    <InfoRow label="Anti-Corruption Policy" value={esg.antiCorruptionPolicy ? "Yes" : "No"} />
                  </CardContent>
                </Card>
              </div>
              {esg.recommendations && (
                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardHeader><CardTitle className="text-sm text-teal-400">Recommendations</CardTitle></CardHeader>
                  <CardContent><p className="text-sm text-muted-foreground">{esg.recommendations}</p></CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="carbon" className="mt-4">
          {!carbon ? (
            <Card className="flex items-center justify-center py-16">
              <div className="text-center text-muted-foreground">
                <Shield className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p>No carbon accounting data</p>
                <p className="text-xs mt-1">
                  {lang === "ar"
                    ? "تُحتسب بيانات الكربون تلقائياً من مستندات التحقق المرفوعة"
                    : "Carbon data is computed automatically from your uploaded verification documents"}
                </p>
              </div>
            </Card>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Scope Breakdown {carbon.year}</CardTitle>
                    <CardDescription>Total: {carbon.totalEmissions.toFixed(0)} tCO₂e</CardDescription>
                  </CardHeader>
                  <CardContent className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={carbonScopeData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                        <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                        <RechartsTooltip contentStyle={{ backgroundColor: 'var(--popover)', borderColor: 'var(--border)', borderRadius: '8px' }} />
                        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                          {carbonScopeData.map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="text-sm">Carbon Metrics</CardTitle></CardHeader>
                  <CardContent>
                    <InfoRow label="Scope 1 (Direct)" value={`${carbon.scope1Emissions.toFixed(1)} tCO₂e`} />
                    <InfoRow label="Scope 2 (Electricity)" value={`${carbon.scope2Emissions.toFixed(1)} tCO₂e`} />
                    <InfoRow label="Scope 3 (Supply Chain)" value={`${carbon.scope3Emissions.toFixed(1)} tCO₂e`} />
                    <InfoRow label="Net Zero Target" value={carbon.netZeroTarget} />
                    <InfoRow label="Net Zero Progress" value={`${carbon.netZeroProgress.toFixed(1)}%`} />
                    {carbon.reductionFromPriorYear != null && (
                      <InfoRow label="YoY Reduction" value={`${carbon.reductionFromPriorYear > 0 ? "↓" : "↑"} ${Math.abs(carbon.reductionFromPriorYear).toFixed(1)} tCO₂e`} />
                    )}
                    {carbon.offsetCredits && (
                      <InfoRow label="Offset Credits" value={`${carbon.offsetCredits.toFixed(1)} tCO₂e`} />
                    )}
                  </CardContent>
                </Card>
              </div>
              {carbon.recommendations && (
                <Card className="border-amber-500/20 bg-amber-500/5">
                  <CardHeader><CardTitle className="text-sm text-amber-400">Reduction Recommendations</CardTitle></CardHeader>
                  <CardContent><p className="text-sm text-muted-foreground">{carbon.recommendations}</p></CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

      </Tabs>

      <FinancialForm companyId={companyId} open={showFinancialForm} onClose={() => setShowFinancialForm(false)} initial={financialFormInitial} />
          </div>
  );
}
