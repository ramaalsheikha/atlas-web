import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, CheckCircle2, RefreshCw, ShieldAlert, Banknote } from "lucide-react";
import { registerFundingInstitution } from "@/api";
import { useI18n } from "@/lib/i18n";
import { PrivacyPolicyConsent } from "@/components/privacy-policy-consent";
import { allConsentsGiven, consentError, initialConsent, type ConsentKey, type ConsentState } from "@/lib/privacy-policy";

interface FormState {
  organizationName: string;
  website: string;
  contactPersonName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
}

const initialForm: FormState = {
  organizationName: "",
  website: "",
  contactPersonName: "",
  email: "",
  phoneNumber: "",
  password: "",
  confirmPassword: "",
};

export default function FundingRegister() {
  const { t, lang } = useI18n();
  const [, navigate] = useLocation();
  const [form, setForm] = useState<FormState>(initialForm);
  const [consent, setConsent] = useState<ConsentState>(initialConsent);
  const [showConsentErrors, setShowConsentErrors] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const updateConsent = (key: ConsentKey, checked: boolean) =>
    setConsent(prev => ({ ...prev, [key]: checked }));

  const normalizePhone = (value: string) => value.replace(/\s/g, "");
  const isValidPhone = (value: string) => /^\+?\d{10,15}$/.test(normalizePhone(value));

  function validate(): string {
    if (!form.organizationName.trim()) return t("reg_fund_err_org_name");
    if (!form.contactPersonName.trim()) return t("reg_fund_err_contact_name");
    if (!form.email.includes("@")) return t("reg_err_email");
    if (!form.phoneNumber.trim()) return `${t("reg_phone")} ${t("reg_err_required_suffix")}`;
    if (!isValidPhone(form.phoneNumber)) return t("reg_err_phone");
    if (form.password.length < 8) return t("reg_err_password_length");
    if (form.password !== form.confirmPassword) return t("reg_err_password_mismatch");
    return consentError(consent, lang);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShowConsentErrors(true);
    const problem = validate();
    if (problem) { setError(problem); return; }
    setError("");
    setLoading(true);

    try {
      await registerFundingInstitution({
        organizationName: form.organizationName.trim(),
        website: form.website.trim() || null,
        contactPersonName: form.contactPersonName.trim(),
        email: form.email.trim(),
        phoneNumber: normalizePhone(form.phoneNumber),
        password: form.password,
        confirmPassword: form.confirmPassword,
        termsAccepted: allConsentsGiven(consent),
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
                <Banknote className="w-6 h-6" />
              </div>
              <h1 className="text-xl font-bold mb-1">{t("reg_fund_title")}</h1>
              <p className="text-sm leading-relaxed mb-6 text-muted-foreground">{t("reg_fund_subtitle")}</p>

              <form onSubmit={handleSubmit} className="space-y-8" noValidate>
                <fieldset className="space-y-4">
                  <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t("reg_fund_sec_org")}</legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fund-org-name" className="block text-sm font-medium mb-1.5">{t("reg_fund_org_label")}</label>
                      <input id="fund-org-name" type="text" value={form.organizationName} placeholder={t("reg_fund_org_ph")}
                        onChange={e => update("organizationName", e.target.value)} className={inputClass} required />
                    </div>
                    <div>
                      <label htmlFor="fund-website" className="block text-sm font-medium mb-1.5">{t("reg_fund_website")}</label>
                      <input id="fund-website" type="url" value={form.website} placeholder={t("reg_fund_website_ph")}
                        onChange={e => update("website", e.target.value)} className={inputClass} />
                    </div>
                  </div>
                </fieldset>

                <fieldset className="space-y-4">
                  <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t("reg_fund_sec_contact")}</legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fund-contact-name" className="block text-sm font-medium mb-1.5">{t("reg_fund_contact_name")}</label>
                      <input id="fund-contact-name" type="text" value={form.contactPersonName} placeholder={t("reg_fund_ph_contact_name")} autoComplete="name"
                        onChange={e => update("contactPersonName", e.target.value)} className={inputClass} required />
                    </div>
                    <div>
                      <label htmlFor="fund-email" className="block text-sm font-medium mb-1.5">{t("reg_org_email")}</label>
                      <input id="fund-email" type="email" value={form.email} placeholder={t("reg_org_email_ph")} autoComplete="email"
                        onChange={e => update("email", e.target.value)} className={inputClass} required />
                    </div>
                    <div>
                      <label htmlFor="fund-phone" className="block text-sm font-medium mb-1.5">{t("reg_phone")}</label>
                      <input id="fund-phone" type="tel" value={form.phoneNumber} placeholder={t("reg_ph_phone")}
                        onChange={e => update("phoneNumber", e.target.value)} className={inputClass} required />
                    </div>
                  </div>
                </fieldset>

                <fieldset className="space-y-4">
                  <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t("reg_fund_sec_account")}</legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fund-password" className="block text-sm font-medium mb-1.5">{t("reg_password")}</label>
                      <input id="fund-password" type="password" value={form.password} autoComplete="new-password"
                        onChange={e => update("password", e.target.value)} className={inputClass} required />
                    </div>
                    <div>
                      <label htmlFor="fund-password-2" className="block text-sm font-medium mb-1.5">{t("reg_confirm_password")}</label>
                      <input id="fund-password-2" type="password" value={form.confirmPassword} autoComplete="new-password"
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
