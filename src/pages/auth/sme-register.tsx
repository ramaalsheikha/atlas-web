import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, CheckCircle2, RefreshCw, ShieldAlert } from "lucide-react";
import { API_BASE } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { GOVERNORATES, SECTORS } from "@/lib/registration-data";
import { verifyRegistrationDocument } from "@/lib/registration-verify";
import { FileField, OcrStatusPanel, type OcrState } from "@/components/registration-file-field";
import { PrivacyPolicyConsent } from "@/components/privacy-policy-consent";
import { allConsentsGiven, consentError, initialConsent, type ConsentKey, type ConsentState } from "@/lib/privacy-policy";

interface FormState {
  companyLegalName: string;
  commercialRegistrationNumber: string;
  businessEmail: string;
  companyPhoneNumber: string;
  companyAddress: string;
  governorate: string;
  businessSector: string;
  businessSectorOther: string;
  ownerFullName: string;
  ownerNationalId: string;
  ownerPhoneNumber: string;
  ownerEmail: string;
  password: string;
  confirmPassword: string;
}

const initialForm: FormState = {
  companyLegalName: "",
  commercialRegistrationNumber: "",
  businessEmail: "",
  companyPhoneNumber: "",
  companyAddress: "",
  governorate: "",
  businessSector: "",
  businessSectorOther: "",
  ownerFullName: "",
  ownerNationalId: "",
  ownerPhoneNumber: "",
  ownerEmail: "",
  password: "",
  confirmPassword: "",
};

export default function SmeRegister() {
  const { t, lang } = useI18n();
  const [, navigate] = useLocation();
  const [form, setForm] = useState<FormState>(initialForm);
  const [consent, setConsent] = useState<ConsentState>(initialConsent);
  const [showConsentErrors, setShowConsentErrors] = useState(false);
  const [idFile, setIdFileState] = useState<File | null>(null);
  const [ownerOcr, setOwnerOcr] = useState<OcrState>({ phase: "idle" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const setIdFile = (file: File | null) => {
    setIdFileState(file);
    setOwnerOcr({ phase: "idle" });
  };

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const updateConsent = (key: ConsentKey, checked: boolean) =>
    setConsent(prev => ({ ...prev, [key]: checked }));

  const normalizePhone = (value: string) => value.replace(/\s/g, "");
  const isValidPhone = (value: string) => /^\+?\d{10,15}$/.test(normalizePhone(value));

  function validate(): string {
    if (!form.companyLegalName.trim()) return t("reg_err_company_name");
    if (!/^\d{6}$/.test(form.commercialRegistrationNumber.trim())) return t("reg_err_cr");
    if (!form.businessEmail.includes("@")) return t("reg_err_biz_email");
    if (!form.companyPhoneNumber.trim()) return `${t("reg_phone")} ${t("reg_err_required_suffix")}`;
    if (!isValidPhone(form.companyPhoneNumber)) return t("reg_err_phone");
    if (!form.companyAddress.trim()) return `${t("reg_company_address")} ${t("reg_err_required_suffix")}`;
    if (!form.governorate) return t("reg_err_governorate");
    if (!form.businessSector) return t("reg_err_sector");
    if (form.businessSector === "Other" && !form.businessSectorOther.trim()) return t("reg_err_sector_other");
    if (!idFile) return `${t("reg_doc_id")} ${t("reg_err_required_suffix")}`;
    if (!form.ownerFullName.trim()) return t("reg_err_owner_name");
    if (!form.ownerNationalId.trim()) return `${t("reg_owner_nid")} ${t("reg_err_required_suffix")}`;
    if (!/^\d{10}$/.test(form.ownerNationalId.trim())) return t("reg_err_nid");
    if (!form.ownerPhoneNumber.trim()) return `${t("reg_owner_phone")} ${t("reg_err_required_suffix")}`;
    if (!isValidPhone(form.ownerPhoneNumber)) return t("reg_err_owner_phone");
    if (!form.ownerEmail.includes("@")) return t("reg_err_owner_email");
    if (form.password.length < 8) return t("reg_err_password_length");
    if (form.password !== form.confirmPassword) return t("reg_err_password_mismatch");
    return consentError(consent, lang);
  }

  async function extractOwnerId(): Promise<{ fullName: string | null; nationalId: string | null }> {
    const expected: Record<string, string> = {
      owner_name_en: form.ownerFullName.trim(),
      national_id: form.ownerNationalId.trim(),
    };

    setOwnerOcr({ phase: "verifying" });
    const result = await verifyRegistrationDocument(idFile!, "owner_id", expected);

    if (result.status !== "done") {
      setOwnerOcr({ phase: result.status === "unavailable" ? "unavailable" : "failed" });
      return { fullName: null, nationalId: null };
    }

    setOwnerOcr(result.allMatch ? { phase: "verified" } : { phase: "mismatch", result });

    const valueOf = (key: string) => result.fields.find(f => f.field === key)?.extracted ?? null;
    return { fullName: valueOf("owner_name_en"), nationalId: valueOf("national_id") };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShowConsentErrors(true);
    const problem = validate();
    if (problem) { setError(problem); return; }
    setError("");
    setLoading(true);

    const extracted = await extractOwnerId();

    const data = new FormData();
    data.append("CompanyLegalName", form.companyLegalName.trim());
    data.append("CommercialRegistrationNumber", form.commercialRegistrationNumber.trim());
    data.append("BusinessEmail", form.businessEmail.trim());
    data.append("CompanyPhoneNumber", normalizePhone(form.companyPhoneNumber));
    data.append("CompanyAddress", form.companyAddress.trim());
    data.append("Governorate", form.governorate);
    data.append("BusinessSector", form.businessSector === "Other" ? form.businessSectorOther.trim() : form.businessSector);
    data.append("OwnerFullName", form.ownerFullName.trim());
    data.append("OwnerNationalId", form.ownerNationalId.trim());
    data.append("OwnerPhoneNumber", normalizePhone(form.ownerPhoneNumber));
    data.append("OwnerEmail", form.ownerEmail.trim());
    data.append("Password", form.password);
    data.append("ConfirmPassword", form.confirmPassword);
    data.append("TermsAccepted", String(allConsentsGiven(consent)));
    if (extracted.fullName) data.append("ExtractedOwnerFullName", extracted.fullName);
    if (extracted.nationalId) data.append("ExtractedOwnerNationalId", extracted.nationalId);
    if (idFile) data.append("PersonalIdDocument", idFile);

    try {
      const res = await fetch(`${API_BASE}/api/Auth/register/sme`, { method: "POST", body: data });
      const body = await res.json().catch(() => ({}));
      if (res.status === 201) {
        setSuccess(true);
        return;
      }
      setError(typeof body?.message === "string" ? body.message : t("reg_err_generic"));
    } catch {
      setError(t("reg_err_network"));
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
              <h1 className="text-xl font-bold mb-2">{t("reg_sme_success_title")}</h1>
              <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
                {t("reg_sme_success_body")}
              </p>
              <button onClick={() => navigate("/login")}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                {t("reg_go_to_signin")} <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold mb-1">{t("reg_sme_title")}</h1>
              <p className="text-sm text-muted-foreground mb-8">{t("reg_sme_subtitle")}</p>

              <form onSubmit={handleSubmit} className="space-y-8" noValidate>
                <fieldset className="space-y-4">
                  <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t("reg_sec_company")}</legend>
                  <div>
                    <label htmlFor="reg-company-name" className="block text-sm font-medium mb-1.5">{t("reg_company_name")}</label>
                    <input id="reg-company-name" type="text" value={form.companyLegalName} placeholder={t("reg_ph_company_name")}
                      onChange={e => update("companyLegalName", e.target.value)} className={inputClass} />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="reg-cr" className="block text-sm font-medium mb-1.5">{t("reg_cr_number")}</label>
                      <input id="reg-cr" type="text" inputMode="numeric" maxLength={6} value={form.commercialRegistrationNumber} placeholder={t("reg_ph_cr")}
                        onChange={e => update("commercialRegistrationNumber", e.target.value.replace(/[^0-9]/g, ""))} className={inputClass} required />
                    </div>
                    <div>
                      <label htmlFor="reg-biz-email" className="block text-sm font-medium mb-1.5">{t("reg_business_email")}</label>
                      <input id="reg-biz-email" type="email" value={form.businessEmail} placeholder={t("reg_ph_biz_email")} autoComplete="email"
                        onChange={e => update("businessEmail", e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="reg-company-phone" className="block text-sm font-medium mb-1.5">{t("reg_phone")}</label>
                      <input id="reg-company-phone" type="tel" value={form.companyPhoneNumber} placeholder={t("reg_ph_phone")}
                        onChange={e => update("companyPhoneNumber", e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="reg-address" className="block text-sm font-medium mb-1.5">{t("reg_company_address")}</label>
                      <input id="reg-address" type="text" value={form.companyAddress} placeholder={t("reg_ph_address")}
                        onChange={e => update("companyAddress", e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="reg-governorate" className="block text-sm font-medium mb-1.5">{t("reg_governorate")}</label>
                      <select id="reg-governorate" value={form.governorate}
                        onChange={e => update("governorate", e.target.value)} className={inputClass}>
                        <option value="" disabled>{t("reg_ph_select_governorate")}</option>
                        {GOVERNORATES.map(g => <option key={g.value} value={g.value}>{lang === "ar" ? g.ar : g.en}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="reg-sector" className="block text-sm font-medium mb-1.5">{t("reg_sector")}</label>
                      <select id="reg-sector" value={form.businessSector}
                        onChange={e => update("businessSector", e.target.value)} className={inputClass}>
                        <option value="" disabled>{t("reg_ph_select_sector")}</option>
                        {SECTORS.map(s => <option key={s.value} value={s.value}>{lang === "ar" ? s.ar : s.value}</option>)}
                      </select>
                    </div>
                    {form.businessSector === "Other" && (
                      <div>
                        <label htmlFor="reg-sector-other" className="block text-sm font-medium mb-1.5">{t("reg_sector_other")}</label>
                        <input id="reg-sector-other" type="text" value={form.businessSectorOther} placeholder={t("reg_ph_sector_other")}
                          onChange={e => update("businessSectorOther", e.target.value)} className={inputClass} required />
                      </div>
                    )}
                  </div>
                </fieldset>

                <fieldset className="space-y-4">
                  <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t("reg_sec_owner")}</legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="reg-owner-name" className="block text-sm font-medium mb-1.5">{t("reg_owner_name")}</label>
                      <input id="reg-owner-name" type="text" value={form.ownerFullName} placeholder={t("reg_ph_owner_name")} autoComplete="name"
                        onChange={e => update("ownerFullName", e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="reg-owner-nid" className="block text-sm font-medium mb-1.5">{t("reg_owner_nid")}</label>
                      <input id="reg-owner-nid" type="text" inputMode="numeric" maxLength={10} value={form.ownerNationalId} placeholder={t("reg_ph_owner_nid")}
                        onChange={e => update("ownerNationalId", e.target.value.replace(/[^0-9]/g, ""))} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="reg-owner-phone" className="block text-sm font-medium mb-1.5">{t("reg_owner_phone")}</label>
                      <input id="reg-owner-phone" type="tel" value={form.ownerPhoneNumber} placeholder={t("reg_ph_phone")}
                        onChange={e => update("ownerPhoneNumber", e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="reg-owner-email" className="block text-sm font-medium mb-1.5">{t("reg_owner_email")}</label>
                      <input id="reg-owner-email" type="email" value={form.ownerEmail} placeholder={t("reg_ph_owner_email")}
                        onChange={e => update("ownerEmail", e.target.value)} className={inputClass} />
                    </div>
                  </div>
                </fieldset>

                <fieldset className="space-y-4">
                  <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t("reg_sec_documents")}</legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <FileField id="reg-doc-id" label={t("reg_doc_id")} file={idFile} onChange={setIdFile} />
                  </div>
                  <OcrStatusPanel state={ownerOcr} fieldLabels={{
                    owner_name_en: t("reg_owner_name"),
                    national_id: t("reg_owner_nid"),
                  }} />
                </fieldset>

                <fieldset className="space-y-4">
                  <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t("reg_sec_security")}</legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="reg-password" className="block text-sm font-medium mb-1.5">{t("reg_password")}</label>
                      <input id="reg-password" type="password" value={form.password} autoComplete="new-password"
                        onChange={e => update("password", e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="reg-password-2" className="block text-sm font-medium mb-1.5">{t("reg_confirm_password")}</label>
                      <input id="reg-password-2" type="password" value={form.confirmPassword} autoComplete="new-password"
                        onChange={e => update("confirmPassword", e.target.value)} className={inputClass} />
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
            </>
          )}
    </div>
  );
}
