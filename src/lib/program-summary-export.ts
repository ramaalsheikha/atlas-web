export interface ProgramExportCriterion {
  name: string;
  weight: number;
  minScore: number;
  aiSupport: boolean;
}

export interface ProgramExportDocument {
  name: string;
  required: boolean;
  formats: string;
}

export interface ProgramExportData {
  code: string;
  name: string;
  status: string;
  category: string;
  fundingType: string;
  organization: string;
  department: string;
  manager: string;
  email: string;
  description: string;
  descriptionAr: string;
  objectives: string;
  openDate: string;
  closeDate: string;
  announceDate: string;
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
  finalReviewDays: string;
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
  documents: ProgramExportDocument[];
  criteria: ProgramExportCriterion[];
  matchFields: string[];
}

const ATLAS_MARK = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M6,16 L8.4,14 L10.4,14.8 L12.4,11.6 L14.4,12.4 L16.4,9.2 L18,8" stroke="#0A0C10" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
  <circle cx="18" cy="8" r="1.6" fill="#C9A24B" />
</svg>`;

function esc(value: string | number | null | undefined): string {
  if (value == null || value === "") return "—";
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function money(value: string): string {
  const n = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(n) && n > 0 ? `JOD ${n.toLocaleString("en-US")}` : "—";
}

function slug(value: string): string {
  const base = value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return base || "programme";
}

export function buildProgramSummaryHtml(p: ProgramExportData, lang: string, generatedAt: Date): string {
  const isAr = lang === "ar";
  const flag = (v: boolean) => v ? (isAr ? "نعم" : "Yes") : (isAr ? "لا" : "No");
  const separator = isAr ? "، " : ", ";
  const list = (values: string[], allLabel: string) => values.length > 0 ? esc(values.join(separator)) : allLabel;

  const title = isAr ? "ملخص برنامج التمويل" : "Funding Programme Summary";
  const generated = generatedAt.toLocaleString(isAr ? "ar-JO" : "en-GB");
  const totalWeight = p.criteria.reduce((a, c) => a + c.weight, 0);

  const rows = (pairs: Array<[string, string]>) =>
    pairs.map(([label, value]) => `<tr><td>${esc(label)}</td><td>${value}</td></tr>`).join("");

  const identityRows = rows([
    [isAr ? "اسم البرنامج" : "Programme name", esc(p.name)],
    [isAr ? "الرمز" : "Code", esc(p.code)],
    [isAr ? "الحالة" : "Status", esc(p.status)],
    [isAr ? "الفئة" : "Category", esc(p.category)],
    [isAr ? "نوع التمويل" : "Funding type", esc(p.fundingType)],
    [isAr ? "الجهة" : "Organisation", esc(p.organization)],
    [isAr ? "الإدارة" : "Department", esc(p.department)],
    [isAr ? "مدير البرنامج" : "Programme manager", esc(p.manager)],
    [isAr ? "البريد الإلكتروني" : "Contact email", esc(p.email)],
    [isAr ? "فتح التقديم" : "Opens", esc(p.openDate)],
    [isAr ? "إغلاق التقديم" : "Closes", esc(p.closeDate)],
    [isAr ? "إعلان النتائج" : "Announcement", esc(p.announceDate)],
  ]);

  const fundingRows = rows([
    [isAr ? "إجمالي الموازنة" : "Total budget", money(p.maxBudget)],
    [isAr ? "الحد الأدنى للتمويل" : "Minimum award", money(p.minFunding)],
    [isAr ? "الحد الأعلى للتمويل" : "Maximum award", money(p.maxFunding)],
    [isAr ? "الحد الأقصى للمستفيدين" : "Maximum beneficiaries", esc(p.maxBeneficiaries)],
    [isAr ? "مصدر التمويل" : "Funding source", esc(p.fundingSource)],
    [isAr ? "آلية الصرف" : "Disbursement method", esc(p.disbursement)],
    [isAr ? "السداد مطلوب" : "Repayment required", flag(p.repayment)],
    [isAr ? "مساهمة مطابقة" : "Matching contribution", flag(p.matchingContrib)],
    [isAr ? "فترة السماح (أشهر)" : "Grace period (months)", esc(p.graceMonths)],
    [isAr ? "نسبة الفائدة/الربح" : "Interest / profit rate", p.interestRate ? `${esc(p.interestRate)}%` : "—"],
    [isAr ? "مدة المراجعة النهائية (أيام)" : "Final review window (days)", esc(p.finalReviewDays)],
  ]);

  const eligibilityRows = rows([
    [isAr ? "الحد الأدنى لعمر الشركة" : "Minimum company age", p.minAge ? `${esc(p.minAge)} ${isAr ? "سنة" : "years"}` : "—"],
    [isAr ? "الحد الأقصى للموظفين" : "Maximum employees", esc(p.maxEmployees)],
    [isAr ? "الحد الأدنى للإيرادات السنوية" : "Minimum annual revenue", money(p.minRevenue)],
    [isAr ? "حالة الشركة" : "Company status", esc(p.companyStatus)],
    [isAr ? "مملوكة لسيدات" : "Women-owned", flag(p.womenOwned)],
    [isAr ? "مملوكة لشباب" : "Youth-owned", flag(p.youthOwned)],
    [isAr ? "الشركات الناشئة مؤهلة" : "Startups eligible", flag(p.startups)],
    [isAr ? "شركات التصدير فقط" : "Export companies only", flag(p.exportOnly)],
    [isAr ? "القطاعات المؤهلة" : "Eligible industries", list(p.industries, isAr ? "جميع القطاعات" : "All industries")],
    [isAr ? "المحافظات المؤهلة" : "Eligible governorates", list(p.governorates, isAr ? "جميع محافظات المملكة" : "All Jordan")],
    [isAr ? "السجل التجاري" : "Commercial registration", flag(p.companyReg)],
    [isAr ? "التسجيل الضريبي" : "Tax registration", flag(p.taxReg)],
    [isAr ? "تسجيل ضريبة المبيعات" : "VAT registration", flag(p.vatReg)],
  ]);

  const documentRows = p.documents.length > 0
    ? p.documents.map(d =>
      `<tr><td>${esc(d.name)}</td><td>${d.required ? (isAr ? "إلزامي" : "Required") : (isAr ? "اختياري" : "Optional")}</td><td>${esc(d.formats)}</td></tr>`).join("")
    : `<tr><td colspan="3">${isAr ? "لم تُحدَّد مستندات." : "No documents selected."}</td></tr>`;

  const criteriaRows = p.criteria.length > 0
    ? p.criteria.map(c =>
      `<tr><td>${esc(c.name)}</td><td>${c.weight}%</td><td>${c.minScore}</td><td>${c.aiSupport ? (isAr ? "نعم" : "Yes") : (isAr ? "لا" : "No")}</td></tr>`).join("")
    : `<tr><td colspan="4">${isAr ? "لم تُحدَّد معايير." : "No criteria defined."}</td></tr>`;

  return `<!doctype html>
<html lang="${isAr ? "ar" : "en"}" dir="${isAr ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8">
<title>${esc(p.name)} — ${title}</title>
<style>
  body { font-family: "Segoe UI", Tahoma, Arial, sans-serif; color: #0A0C10; margin: 40px auto; max-width: 820px; padding: 0 24px; }
  header { border-bottom: 3px solid #C9A24B; padding-bottom: 16px; margin-bottom: 24px; }
  .brand { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
  .wordmark { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; }
  .wordmark .dot { color: #C9A24B; }
  h1 { margin: 0 0 4px; font-size: 24px; }
  h2 { font-size: 15px; margin: 28px 0 8px; text-transform: uppercase; letter-spacing: 0.06em; color: #565D6B; }
  .meta { color: #565D6B; font-size: 13px; margin: 2px 0; }
  .draft { display: inline-block; border: 1px solid #C9A24B; color: #8A6D1F; background: #F6F4EE; border-radius: 999px; padding: 2px 10px; font-size: 12px; font-weight: 600; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th { text-align: ${isAr ? "right" : "left"}; font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; color: #565D6B; padding: 6px 10px; border-bottom: 1px solid #E4E6EA; }
  td { padding: 8px 10px; border-bottom: 1px solid #E4E6EA; vertical-align: top; }
  table.kv td:last-child { text-align: ${isAr ? "left" : "right"}; }
  .body-text { font-size: 13px; line-height: 1.7; background: #F6F4EE; border: 1px solid #E4D9BD; border-radius: 8px; padding: 14px 16px; }
  .muted { color: #8A8F98; font-size: 13px; }
  .total { font-weight: 700; }
  footer { margin-top: 36px; font-size: 11px; color: #8A8F98; border-top: 1px solid #E4E6EA; padding-top: 12px; }
  @media print { body { margin: 0 auto; } }
</style>
</head>
<body>
<header>
  <div class="brand">${ATLAS_MARK}<span class="wordmark">ATLAS<span class="dot">.</span></span></div>
  <h1>${title}</h1>
  <p class="meta">${esc(p.name)} · ${esc(p.code)} · ${esc(p.organization)}</p>
  <p class="meta">${isAr ? "تاريخ الإصدار" : "Generated"}: ${generated} · <span class="draft">${esc(p.status)}</span></p>
</header>

<h2>${isAr ? "بيانات البرنامج" : "Programme identity"}</h2>
<table class="kv">${identityRows}</table>

${p.objectives ? `<h2>${isAr ? "الأهداف" : "Objectives"}</h2><div class="body-text">${esc(p.objectives)}</div>` : ""}
${p.description ? `<h2>${isAr ? "الوصف" : "Description"}</h2><div class="body-text">${esc(p.description)}</div>` : ""}
${p.descriptionAr ? `<h2>${isAr ? "الوصف (عربي)" : "Description (Arabic)"}</h2><div class="body-text" dir="rtl">${esc(p.descriptionAr)}</div>` : ""}

<h2>${isAr ? "هيكل التمويل" : "Funding structure"}</h2>
<table class="kv">${fundingRows}</table>

<h2>${isAr ? "شروط الأهلية" : "Eligibility"}</h2>
<table class="kv">${eligibilityRows}</table>

<h2>${isAr ? "المستندات المطلوبة" : "Required documents"}</h2>
<table>
  <tr><th>${isAr ? "المستند" : "Document"}</th><th>${isAr ? "الإلزامية" : "Requirement"}</th><th>${isAr ? "الصيغ" : "Formats"}</th></tr>
  ${documentRows}
</table>

<h2>${isAr ? "معايير التقييم" : "Evaluation criteria"}</h2>
<table>
  <tr><th>${isAr ? "المعيار" : "Criterion"}</th><th>${isAr ? "الوزن" : "Weight"}</th><th>${isAr ? "الحد الأدنى" : "Min. score"}</th><th>${isAr ? "دعم الذكاء الاصطناعي" : "AI supported"}</th></tr>
  ${criteriaRows}
  <tr class="total"><td>${isAr ? "المجموع" : "Total"}</td><td>${totalWeight}%</td><td></td><td></td></tr>
</table>
${totalWeight !== 100 ? `<p class="muted">${isAr
  ? `مجموع الأوزان ${totalWeight}% ويجب أن يساوي 100% قبل النشر.`
  : `Weights total ${totalWeight}% and must equal 100% before publishing.`}</p>` : ""}

<h2>${isAr ? "حقول المطابقة الذكية" : "AI matching fields"}</h2>
<p class="muted">${p.matchFields.length > 0 ? esc(p.matchFields.join(separator)) : (isAr ? "لم تُحدَّد حقول." : "No matching fields selected.")}</p>

<footer>${isAr
  ? "أُنشئ هذا الملخص من مسودة البرنامج في منصة أطلس. لا يُعد إعلاناً رسمياً حتى يُنشر البرنامج."
  : "Generated from the programme draft in the Atlas platform. Not an official call for applications until the programme is published."}</footer>
</body>
</html>`;
}

export function downloadProgramSummary(p: ProgramExportData, lang: string, generatedAt: Date = new Date()): void {
  const html = buildProgramSummaryHtml(p, lang, generatedAt);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `atlas-programme-${slug(p.code || p.name)}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
