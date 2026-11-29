import { useRef, useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, CheckCircle2, RefreshCw, ShieldAlert, Globe2 } from "lucide-react";
import { registerGovernment } from "@/api";
import { useI18n } from "@/lib/i18n";
import { GOVERNORATES } from "@/lib/registration-data";
import { verifyRegistrationDocument } from "@/lib/registration-verify";
import { FileField, OcrStatusPanel, type OcrState } from "@/components/registration-file-field";
import { PrivacyPolicyConsent } from "@/components/privacy-policy-consent";
import { consentError, initialConsent, type ConsentKey, type ConsentState } from "@/lib/privacy-policy";

interface FormState {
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
  confirmPassword: string;
}

const initialForm: FormState = {
  organizationName: "",
  department: "",
  email: "",
  phoneNumber: "",
  address: "",
  governorate: "",
  officerName: "",
  jobTitle: "",
  officerNationalId: "",
  officerEmail: "",
  mobileNumber: "",
  password: "",
  confirmPassword: "",
};

export default function GovRegister() {
  const { t, lang } = useI18n();
  const [, navigate] = useLocation();
  const [form, setForm] = useState<FormState>(initialForm);
  const [consent, setConsent] = useState<ConsentState>(initialConsent);
  const [showConsentErrors, setShowConsentErrors] = useState(false);
  const [employeeIdFile, setEmployeeIdFileState] = useState<File | null>(null);
  const [assignmentFile, setAssignmentFile] = useState<File | null>(null);
  const [employeeOcr, setEmployeeOcr] = useState<OcrState>({ phase: "idle" });
  const employeeSignature = useRef<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const updateConsent = (key: ConsentKey, checked: boolean) =>
    setConsent(prev => ({ ...prev, [key]: checked }));

  const setEmployeeIdFile = (file: File | null) => {
    setEmployeeIdFileState(file);
    setEmployeeOcr({ phase: "idle" });
    employeeSignature.current = null;
  };

  function validate(): string {
    if (!form.organizationName.trim()) return t("reg_gov_err_org_name");
    if (!form.department.trim()) return t("reg_gov_err_department");
    if (!form.email.includes("@")) return t("reg_err_email");
    if (!form.governorate) return t("reg_err_governorate");
    if (!form.officerName.trim()) return t("reg_gov_err_officer_name");
    if (!form.officerNationalId.trim()) return t("reg_gov_err_national_id");
    if (!form.officerEmail.includes("@")) return t("reg_err_email");
    if (!employeeIdFile) return t("reg_gov_err_employee_id_doc");
    if (form.password.length < 8) return t("reg_err_password_length");
    if (form.password !== form.confirmPassword) return t("reg_err_password_mismatch");
    return consentError(consent, lang);
  }

  async function verifyDocuments(): Promise<boolean> {
    const employeeExpected: Record<string, string> = {
      employee_name_en: form.officerName.trim(),
      national_id: form.officerNationalId.trim(),
    };
    const employeeSig = JSON.stringify([
      employeeIdFile!.name, employeeIdFile!.size, employeeIdFile!.lastModified, employeeExpected,
    ]);

    if (employeeSignature.current !== employeeSig) {
      setEmployeeOcr({ phase: "verifying" });
      const result = await verifyRegistrationDocument(employeeIdFile!, "employee_id", employeeExpected);

      if (result.status !== "done") {
        setEmployeeOcr({ phase: result.status === "unavailable" ? "unavailable" : "failed" });
        return false;
      }

      if (!result.allMatch) {
        setEmployeeOcr({ phase: "mismatch", result });
        setError(t("reg_err_doc_not_verified"));
        return false;
      }

      employeeSignature.current = employeeSig;
      setEmployeeOcr({ phase: "verified" });
    }

    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShowConsentErrors(true);
    const problem = validate();
    if (problem) { setError(problem); return; }
    setError("");
    setLoading(true);

    if (!(await verifyDocuments())) {
      setLoading(false);
      return;
    }

    try {
      await registerGovernment({
        organizationName: form.organizationName.trim(),
        department: form.department.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim(),
        address: form.address.trim(),
        governorate: form.governorate,
        officerName: form.officerName.trim(),
        jobTitle: form.jobTitle.trim(),
        officerNationalId: form.officerNationalId.trim(),
        officerEmail: form.officerEmail.trim(),
        mobileNumber: form.mobileNumber.trim(),
        password: form.password,
        commercialRegisterDocument: null,
        employeeIdDocument: employeeIdFile,
        assignmentLetterDocument: assignmentFile,
      });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error && err.message && !err.message.startsWith("Request failed")
        ? err.message
        : t("reg_err_generic"));
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring transition-all";

  return (
    <div className="w-full rounded-2xl border border-card-border bg-card p-7 sm:p-8 shadow-lg">
          {success ? (
            <div className="text-center py-4">
              <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h1 className="text-xl font-bold mb-2">{t("reg_org_success_title")}</h1>
              <p className="text-sm text-muted-foreground mb-6">
                {t("reg_org_success_body")}
              </p>
              <button onClick={() => navigate("/login")}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                {t("reg_go_to_signin")} <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          ) : (
            <>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-accent text-foreground">
                <Globe2 className="w-6 h-6" />
              </div>
              <h1 className="text-xl font-bold mb-1">{t("reg_gov_title")}</h1>
              <p className="text-sm leading-relaxed mb-6 text-muted-foreground">{t("reg_gov_subtitle")}</p>

              <form onSubmit={handleSubmit} className="space-y-8" noValidate>
                <fieldset className="space-y-4">
                  <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t("reg_gov_org_label")}</legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="gov-org-name" className="block text-sm font-medium mb-1.5">{t("reg_gov_org_label")}</label>
                      <input id="gov-org-name" type="text" value={form.organizationName} placeholder={t("reg_gov_org_ph")}
                        onChange={e => update("organizationName", e.target.value)} className={inputClass} required />
                    </div>
                    <div>
                      <label htmlFor="gov-department" className="block text-sm font-medium mb-1.5">{t("reg_gov_sec_label")}</label>
                      <input id="gov-department" type="text" value={form.department} placeholder={t("reg_gov_sec_ph")}
                        onChange={e => update("department", e.target.value)} className={inputClass} required />
                    </div>
                    <div>
                      <label htmlFor="gov-email" className="block text-sm font-medium mb-1.5">{t("reg_gov_official_email")}</label>
                      <input id="gov-email" type="email" value={form.email} placeholder={t("reg_org_email_ph")} autoComplete="email"
                        onChange={e => update("email", e.target.value)} className={inputClass} required />
                    </div>
                    <div>
                      <label htmlFor="gov-phone" className="block text-sm font-medium mb-1.5">{t("reg_gov_phone")}</label>
                      <input id="gov-phone" type="tel" value={form.phoneNumber} placeholder={t("reg_ph_phone")}
                        onChange={e => update("phoneNumber", e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="gov-address" className="block text-sm font-medium mb-1.5">{t("reg_gov_address")}</label>
                      <input id="gov-address" type="text" value={form.address} placeholder={t("reg_ph_address")}
                        onChange={e => update("address", e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="gov-governorate" className="block text-sm font-medium mb-1.5">{t("reg_governorate")}</label>
                      <select id="gov-governorate" value={form.governorate}
                        onChange={e => update("governorate", e.target.value)} className={inputClass}>
                        <option value="" disabled>{t("reg_ph_select_governorate")}</option>
                        {GOVERNORATES.map(g => <option key={g.value} value={g.value}>{lang === "ar" ? g.ar : g.en}</option>)}
                      </select>
                    </div>
                  </div>
                </fieldset>

                <fieldset className="space-y-4">
                  <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t("reg_gov_sec_officer")}</legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="gov-officer-name" className="block text-sm font-medium mb-1.5">{t("reg_gov_officer_name")}</label>
                      <input id="gov-officer-name" type="text" value={form.officerName} placeholder={t("reg_gov_ph_officer_name")} autoComplete="name"
                        onChange={e => update("officerName", e.target.value)} className={inputClass} required />
                    </div>
                    <div>
                      <label htmlFor="gov-job-title" className="block text-sm font-medium mb-1.5">{t("reg_gov_job_title")}</label>
                      <input id="gov-job-title" type="text" value={form.jobTitle} placeholder={t("reg_gov_ph_job_title")}
                        onChange={e => update("jobTitle", e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="gov-national-id" className="block text-sm font-medium mb-1.5">{t("reg_gov_national_id")}</label>
                      <input id="gov-national-id" type="text" inputMode="numeric" value={form.officerNationalId} placeholder={t("reg_gov_ph_national_id")}
                        onChange={e => update("officerNationalId", e.target.value)} className={inputClass} required />
                    </div>
                    <div>
                      <label htmlFor="gov-officer-email" className="block text-sm font-medium mb-1.5">{t("reg_gov_officer_email")}</label>
                      <input id="gov-officer-email" type="email" value={form.officerEmail} placeholder={t("reg_org_email_ph")}
                        onChange={e => update("officerEmail", e.target.value)} className={inputClass} required />
                    </div>
                    <div>
                      <label htmlFor="gov-mobile" className="block text-sm font-medium mb-1.5">{t("reg_gov_mobile")}</label>
                      <input id="gov-mobile" type="tel" value={form.mobileNumber} placeholder={t("reg_ph_phone")}
                        onChange={e => update("mobileNumber", e.target.value)} className={inputClass} />
                    </div>
                  </div>
                </fieldset>

                <fieldset className="space-y-4">
                  <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t("reg_sec_documents")}</legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <FileField id="gov-doc-employee" label={t("reg_gov_doc_employee_id")} file={employeeIdFile} onChange={setEmployeeIdFile} />
                    <FileField id="gov-doc-assignment" label={t("reg_gov_doc_assignment")} file={assignmentFile} onChange={setAssignmentFile} />
                  </div>
                  <OcrStatusPanel state={employeeOcr} fieldLabels={{
                    employee_name_en: t("reg_gov_officer_name"),
                    national_id: t("reg_gov_national_id"),
                  }} />
                </fieldset>

                <fieldset className="space-y-4">
                  <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t("reg_sec_security")}</legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="gov-password" className="block text-sm font-medium mb-1.5">{t("reg_password")}</label>
                      <input id="gov-password" type="password" value={form.password} autoComplete="new-password"
                        onChange={e => update("password", e.target.value)} className={inputClass} required />
                    </div>
                    <div>
                      <label htmlFor="gov-password-2" className="block text-sm font-medium mb-1.5">{t("reg_confirm_password")}</label>
                      <input id="gov-password-2" type="password" value={form.confirmPassword} autoComplete="new-password"
                        onChange={e => update("confirmPassword", e.target.value)} className={inputClass} required />
                    </div>
                  </div>
                </fieldset>

                <PrivacyPolicyConsent value={consent} onChange={updateConsent} showErrors={showConsentErrors} />

                {error && (
                  <div role="alert" className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 dark:text-red-300 dark:bg-red-900/30 dark:border-red-300/30 rounded-lg px-3 py-2">
                    <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />{error}
                  </div>
                )}

                <button type="submit" disabled={loading}
                  className="w-full flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all disabled:opacity-70 bg-primary text-primary-foreground hover:bg-primary/90">
                  {loading
                    ? <><RefreshCw className="w-4 h-4 animate-spin" />{t("reg_creating_account")}</>
                    : <>{t("reg_create_account")} <ArrowRight className="w-4 h-4 rtl:rotate-180" /></>}
                </button>
              </form>

              <p className="text-[11px] leading-relaxed mt-5 pt-4 border-t border-border text-muted-foreground">
                {t("reg_org_review_note")}
              </p>
            </>
          )}
    </div>
  );
}
