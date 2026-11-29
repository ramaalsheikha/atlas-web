import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useGetFinancialIdentity, getGetFinancialIdentityQueryKey,
  useFinancialDataStatus, getFinancialDataStatusQueryKey,
  useGetCompany, getGetCompanyQueryKey,
  useGetEsgAssessment, getGetEsgAssessmentQueryKey,
  useGetCarbonAccounting, getGetCarbonAccountingQueryKey,
} from "@/api";
import type { FinancialDataSlot } from "@/api/types";
import { useI18n } from "@/lib/i18n";

function esc(value: string | number | null | undefined): string {
  if (value == null) return "—";
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function money(value: number | null | undefined): string {
  if (value == null) return "—";
  return `$${value.toLocaleString()}`;
}

const ATLAS_MARK = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M6,16 L8.4,14 L10.4,14.8 L12.4,11.6 L14.4,12.4 L16.4,9.2 L18,8" stroke="#0A0C10" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
  <circle cx="18" cy="8" r="1.6" fill="#C9A24B" />
</svg>`;

export default function FinancialIdentityDownload({ companyId }: { companyId: number }) {
  const { lang } = useI18n();
  const { data: company } = useGetCompany(companyId, {
    query: { enabled: !!companyId, queryKey: getGetCompanyQueryKey(companyId) }
  });
  const { data: fi } = useGetFinancialIdentity(companyId, {
    query: { enabled: !!companyId, queryKey: getGetFinancialIdentityQueryKey(companyId) }
  });
  const { data: dataStatus } = useFinancialDataStatus(companyId, {
    query: { enabled: !!companyId, queryKey: getFinancialDataStatusQueryKey(companyId) }
  });
  const { data: esg } = useGetEsgAssessment(companyId, {
    query: { enabled: !!companyId, queryKey: getGetEsgAssessmentQueryKey(companyId) }
  });
  const { data: carbon } = useGetCarbonAccounting(companyId, {
    query: { enabled: !!companyId, queryKey: getGetCarbonAccountingQueryKey(companyId) }
  });

  if (!company) return null;

  function slotRow(label: string, slot: FinancialDataSlot | undefined): string {
    if (!slot) return "";
    const source = slot.estimated
      ? (lang === "ar" ? "تقديري" : "Estimated")
      : slot.source
        ? `${lang === "ar" ? "مستخرج بواسطة OCR" : "OCR extracted"} (${esc(slot.source)})`
        : (lang === "ar" ? "مُدخل يدوياً" : "Manually entered");
    return `<tr><td>${esc(label)}</td><td>${money(slot.value)}</td><td>${source}${slot.period ? ` · ${esc(slot.period)}` : ""}</td></tr>`;
  }

  function handleDownload() {
    const isAr = lang === "ar";
    const title = isAr ? "الهوية المالية" : "Financial Identity";
    const generated = new Date().toLocaleString(isAr ? "ar-JO" : "en-GB");

    const profileRows = [
      [isAr ? "الاسم" : "Name", esc(company!.name)],
      [isAr ? "رقم التسجيل" : "Registration", esc(company!.registrationNumber)],
      [isAr ? "المحافظة" : "Governorate", esc(company!.governorate)],
      [isAr ? "القطاع" : "Business sector", esc(company!.sector ?? company!.industry)],
      [isAr ? "الدولة" : "Country", esc(company!.country)],
      [isAr ? "سنة التأسيس" : "Founded", esc(company!.foundedYear)],
      [isAr ? "عدد الموظفين" : "Employees", company!.employeeCount != null ? esc(company!.employeeCount.toLocaleString()) : "—"],
      [isAr ? "الإيرادات السنوية" : "Annual revenue", company!.annualRevenue != null ? money(company!.annualRevenue as number) : "—"],
      [isAr ? "الموقع الإلكتروني" : "Website", esc(company!.website)],
      [isAr ? "الحالة" : "Status", esc(company!.status)],
    ].map(([label, value]) => `<tr><td>${label}</td><td>${value}</td></tr>`).join("");

    const scoreRows = fi ? [
      [isAr ? "التقييم العام" : "Overall", fi.overallScore],
      [isAr ? "الائتمان" : "Credit", fi.creditScore],
      [isAr ? "السيولة" : "Liquidity", fi.liquidityScore],
      [isAr ? "الملاءة" : "Solvency", fi.solvencyScore],
      [isAr ? "الربحية" : "Profitability", fi.profitabilityScore],
      [isAr ? "المخاطر" : "Risk", fi.riskScore],
    ].map(([label, value]) =>
      `<tr><td>${esc(label as string)}</td><td>${(value as number).toFixed(1)} / 100</td></tr>`).join("") : "";

    const metricRows = fi ? [
      [isAr ? "الإيرادات" : "Revenue", money(fi.revenue)],
      [isAr ? "صافي الربح" : "Net profit", money(fi.netProfit)],
      [isAr ? "إجمالي الأصول" : "Total assets", money(fi.totalAssets)],
      [isAr ? "إجمالي الالتزامات" : "Total liabilities", money(fi.totalLiabilities)],
      [isAr ? "التدفق النقدي" : "Cash flow", money(fi.cashFlow)],
      [isAr ? "نسبة الدين" : "Debt ratio", fi.debtRatio != null ? `${(fi.debtRatio * 100).toFixed(1)}%` : "—"],
      [isAr ? "النسبة الحالية" : "Current ratio", fi.currentRatio != null ? fi.currentRatio.toFixed(2) : "—"],
      [isAr ? "جاهزية التمويل" : "Funding readiness", esc(fi.fundingReadiness)],
    ].map(([label, value]) => `<tr><td>${esc(label)}</td><td>${esc(value)}</td></tr>`).join("") : "";

    const slotRows = dataStatus ? [
      slotRow(isAr ? "الإيرادات" : "Revenue", dataStatus.revenue),
      slotRow(isAr ? "صافي الربح" : "Net profit", dataStatus.netProfit),
      slotRow(isAr ? "إجمالي الأصول" : "Total assets", dataStatus.totalAssets),
      slotRow(isAr ? "إجمالي الالتزامات" : "Total liabilities", dataStatus.totalLiabilities),
      slotRow(isAr ? "التدفق النقدي" : "Cash flow", dataStatus.cashFlow),
      slotRow(isAr ? "الأصول المتداولة" : "Current assets", dataStatus.currentAssets),
      slotRow(isAr ? "الالتزامات المتداولة" : "Current liabilities", dataStatus.currentLiabilities),
    ].join("") : "";

    const esgRows = esg ? [
      [isAr ? "التقييم العام" : "Overall", `${esg.overallScore.toFixed(1)} / 100`],
      [isAr ? "التصنيف" : "Rating", esc(esg.rating)],
      [isAr ? "البيئي" : "Environmental", esg.environmentalScore.toFixed(1)],
      [isAr ? "الاجتماعي" : "Social", esg.socialScore.toFixed(1)],
      [isAr ? "الحوكمة" : "Governance", esg.governanceScore.toFixed(1)],
      [isAr ? "المئين القطاعي" : "Industry percentile", esg.industryPercentile != null ? `${esg.industryPercentile.toFixed(0)}th` : "—"],
      [isAr ? "الطاقة المتجددة" : "Renewable energy", esg.renewableEnergyPct != null ? `${esg.renewableEnergyPct}%` : "—"],
      [isAr ? "إعادة تدوير النفايات" : "Waste recycling", esg.wasteRecyclingPct != null ? `${esg.wasteRecyclingPct}%` : "—"],
      [isAr ? "تنوع الموظفين" : "Employee diversity", esg.employeeDiversityPct != null ? `${esg.employeeDiversityPct}%` : "—"],
      [isAr ? "استقلالية المجلس" : "Board independence", esg.boardIndependencePct != null ? `${esg.boardIndependencePct}%` : "—"],
      [isAr ? "سياسة مكافحة الفساد" : "Anti-corruption policy", esg.antiCorruptionPolicy != null ? (esg.antiCorruptionPolicy ? (isAr ? "نعم" : "Yes") : (isAr ? "لا" : "No")) : "—"],
    ].map(([label, value]) => `<tr><td>${esc(label)}</td><td>${esc(value)}</td></tr>`).join("") : "";

    const carbonRows = carbon ? [
      [isAr ? "السنة" : "Year", esc(carbon.year)],
      [isAr ? "إجمالي الانبعاثات" : "Total emissions", `${carbon.totalEmissions.toFixed(1)} tCO₂e`],
      [isAr ? "النطاق 1 (مباشر)" : "Scope 1 (Direct)", `${carbon.scope1Emissions.toFixed(1)} tCO₂e`],
      [isAr ? "النطاق 2 (الكهرباء)" : "Scope 2 (Electricity)", `${carbon.scope2Emissions.toFixed(1)} tCO₂e`],
      [isAr ? "النطاق 3 (سلسلة التوريد)" : "Scope 3 (Supply chain)", `${carbon.scope3Emissions.toFixed(1)} tCO₂e`],
      [isAr ? "هدف الحياد الكربوني" : "Net zero target", esc(carbon.netZeroTarget)],
      [isAr ? "التقدم نحو الحياد" : "Net zero progress", `${carbon.netZeroProgress.toFixed(1)}%`],
      [isAr ? "التخفيض عن العام السابق" : "YoY reduction", carbon.reductionFromPriorYear != null ? `${carbon.reductionFromPriorYear.toFixed(1)} tCO₂e` : "—"],
      [isAr ? "أرصدة التعويض" : "Offset credits", carbon.offsetCredits != null ? `${carbon.offsetCredits.toFixed(1)} tCO₂e` : "—"],
    ].map(([label, value]) => `<tr><td>${esc(label)}</td><td>${esc(value)}</td></tr>`).join("") : "";

    const insights = fi ? (isAr && fi.aiInsightsAr ? fi.aiInsightsAr : fi.aiInsights) : null;

    const html = `<!doctype html>
<html lang="${isAr ? "ar" : "en"}" dir="${isAr ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8">
<title>${esc(company!.name)} — ${title}</title>
<style>
  body { font-family: "Segoe UI", Tahoma, Arial, sans-serif; color: #0A0C10; margin: 40px auto; max-width: 800px; padding: 0 24px; }
  header { border-bottom: 3px solid #C9A24B; padding-bottom: 16px; margin-bottom: 24px; }
  .brand { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
  .wordmark { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; }
  .wordmark .dot { color: #C9A24B; }
  h1 { margin: 0 0 4px; font-size: 24px; }
  h2 { font-size: 15px; margin: 28px 0 8px; text-transform: uppercase; letter-spacing: 0.06em; color: #565D6B; }
  .meta { color: #565D6B; font-size: 13px; margin: 2px 0; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  td { padding: 8px 10px; border-bottom: 1px solid #E4E6EA; }
  td:last-child { text-align: ${isAr ? "left" : "right"}; }
  .slots td:last-child { text-align: ${isAr ? "left" : "right"}; font-size: 12px; color: #565D6B; }
  .big { font-size: 40px; font-weight: 700; color: #0F5132; }
  .insights { background: #F6F4EE; border: 1px solid #E4D9BD; border-radius: 8px; padding: 14px 16px; font-size: 13px; line-height: 1.6; }
  .muted { color: #8A8F98; font-size: 13px; }
  footer { margin-top: 36px; font-size: 11px; color: #8A8F98; border-top: 1px solid #E4E6EA; padding-top: 12px; }
  @media print { body { margin: 0 auto; } }
</style>
</head>
<body>
<header>
  <div class="brand">${ATLAS_MARK}<span class="wordmark">ATLAS<span class="dot">.</span></span></div>
  <h1>${title}</h1>
  <p class="meta">${esc(company!.name)} · ${esc(company!.registrationNumber)} · ${esc(company!.sector ?? company!.industry)}</p>
  <p class="meta">${isAr ? "تاريخ الإصدار" : "Generated"}: ${generated}</p>
</header>

${fi ? `<div class="big">${fi.overallScore.toFixed(0)}<span style="font-size:18px;color:#565D6B"> / 100</span></div>` : ""}

<h2>${isAr ? "ملف الشركة" : "Company profile"}</h2>
<table>${profileRows}</table>

${fi ? `<h2>${isAr ? "التقييمات" : "Assessment"}</h2>
<table>${scoreRows}</table>

<h2>${isAr ? "المؤشرات المالية" : "Financial metrics"}</h2>
<table>${metricRows}</table>` : `<h2>${isAr ? "الهوية المالية" : "Financial identity"}</h2><p class="muted">${isAr ? "لم تُولَّد الهوية المالية بعد." : "No financial identity generated yet."}</p>`}

${slotRows ? `<h2>${isAr ? "مصادر البيانات (المستخرجة بواسطة OCR)" : "Data sources (OCR extraction)"}</h2>
<table class="slots">${slotRows}</table>` : ""}

<h2>${isAr ? "تقييم ESG" : "ESG assessment"}</h2>
${esg ? `<table>${esgRows}</table>${esg.recommendations ? `<div class="insights" style="margin-top:12px">${esc(esg.recommendations)}</div>` : ""}`
      : `<p class="muted">${isAr ? "يُحتسب تقييم ESG من مستندات التحقق المرفوعة." : "ESG is computed from uploaded verification documents."}</p>`}

<h2>${isAr ? "المحاسبة الكربونية" : "Carbon accounting"}</h2>
${carbon ? `<table>${carbonRows}</table>${carbon.recommendations ? `<div class="insights" style="margin-top:12px">${esc(carbon.recommendations)}</div>` : ""}`
         : `<p class="muted">${isAr ? "تُحتسب بيانات الكربون من مستندات التحقق المرفوعة." : "Carbon data is computed from uploaded verification documents."}</p>`}

${insights ? `<h2>${isAr ? "تحليل الذكاء الاصطناعي" : "AI insights"}</h2>
<div class="insights">${esc(insights)}</div>` : ""}

<footer>${isAr
  ? "أُنشئ هذا المستند بواسطة منصة أطلس استناداً إلى بيانات الملف والهوية المالية وتقييم ESG والمحاسبة الكربونية."
  : "This document was generated by the Atlas platform from Profile, Financial Identity, ESG and Carbon data."}</footer>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `atlas-financial-identity-${companyId}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <Button size="sm" variant="outline" className="gap-1.5" onClick={handleDownload}>
      <Download className="w-4 h-4" />
      {lang === "ar" ? "تنزيل الهوية المالية" : "Download Financial Identity"}
    </Button>
  );
}
