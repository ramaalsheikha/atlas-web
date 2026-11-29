import { useState } from "react";
import { useLocation, Link } from "wouter";
import {
  Mail, Lock, Eye, EyeOff, ArrowRight,
  RefreshCw, ShieldAlert, Clock3,
} from "lucide-react";
import { useRole } from "@/context/role-context";
import { useI18n } from "@/lib/i18n";
import { ThemeToggle, LangToggle } from "@/components/theme-lang-toggle";

const T = {
  en: {
    tagline: "AI Financial Identity Platform · Jordan",
    title: "Sign in to Atlas",
    subtitle: "Access your workspace with your email and password.",
    email: "Email Address", password: "Password", forgot: "Forgot password?",
    remember: "Remember this device", signin: "Sign In", signingIn: "Signing in…",
    secure: "Secured with 256-bit encryption · CBJ compliant",
    noAccount: "New to Atlas?", register: "Create an account",
    failed: "Sign-in failed. Check your email and password.",
    unreachable: "Could not reach the server. Please try again.",
    invalidEmail: "Please enter a valid email address",
    passwordRequired: "Password is required",
    pending: "Your account is under review. The Atlas team is verifying your registration — you will be able to sign in once it is approved.",
    rejected: "Your account registration was not approved. Contact the Atlas team for more information.",
    suspended: "Your account has been suspended. Contact the Atlas team to restore access.",
    footer: "© 2026 Atlas Financial Technologies · Amman, Jordan",
  },
  ar: {
    tagline: "منصة الهوية المالية الذكية · الأردن",
    title: "تسجيل الدخول إلى أطلس",
    subtitle: "ادخل إلى مساحة عملك باستخدام بريدك الإلكتروني وكلمة المرور.",
    email: "البريد الإلكتروني", password: "كلمة المرور", forgot: "نسيت كلمة المرور؟",
    remember: "تذكر هذا الجهاز", signin: "تسجيل الدخول", signingIn: "جارٍ تسجيل الدخول…",
    secure: "محمي بتشفير 256-بت · متوافق مع البنك المركزي الأردني",
    noAccount: "جديد على أطلس؟", register: "إنشاء حساب",
    failed: "فشل تسجيل الدخول. تحقق من البريد وكلمة المرور.",
    unreachable: "تعذر الوصول إلى الخادم. حاول مرة أخرى.",
    invalidEmail: "يرجى إدخال بريد إلكتروني صحيح",
    passwordRequired: "كلمة المرور مطلوبة",
    pending: "حسابك قيد المراجعة. يقوم فريق أطلس بالتحقق من تسجيلك — ستتمكن من الدخول بعد الموافقة.",
    rejected: "لم تتم الموافقة على تسجيل حسابك. تواصل مع فريق أطلس لمزيد من المعلومات.",
    suspended: "تم تعليق حسابك. تواصل مع فريق أطلس لاستعادة الوصول.",
    footer: "© 2026 أطلس للتقنيات المالية · عمّان، الأردن",
  },
};

function BrandBlock({ tagline }: { tagline: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-9 h-9 rounded-lg bg-ink dark:bg-white/10 flex items-center justify-center">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6,16 L8.4,14 L10.4,14.8 L12.4,11.6 L14.4,12.4 L16.4,9.2 L18,8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="18" cy="8" r="1.6" fill="#C9A24B" />
        </svg>
      </div>
      <div>
        <p className="font-display font-bold tracking-tight text-foreground leading-tight">ATLAS<span className="text-[#C9A24B]">.</span></p>
        <p className="text-[10px] text-muted-foreground">{tagline}</p>
      </div>
    </div>
  );
}

export default function Login() {
  const { login } = useRole();
  const [, navigate] = useLocation();
  const { lang } = useI18n();
  const isAr = lang === "ar";
  const t = T[lang];

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.includes("@")) { setError(t.invalidEmail); return; }
    if (!password) { setError(t.passwordRequired); return; }
    setNotice("");
    setLoading(true);
    try {
      const session = await login(email, password);
      if (session.accountStatus === "pending") { setNotice(t.pending); return; }
      if (session.accountStatus === "rejected") { setError(t.rejected); return; }
      if (session.accountStatus === "suspended") { setError(t.suspended); return; }
      navigate(session.role === "admin" ? "/admin" : `/${session.role}`);
    } catch (err) {
      const message = err instanceof Error && err.message && !err.message.startsWith("Request failed")
        ? err.message
        : err instanceof TypeError ? t.unreachable : t.failed;
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <div className="flex items-center justify-between px-6 py-4 max-w-lg w-full mx-auto">
        <BrandBlock tagline={t.tagline} />
        <div className="flex items-center gap-2">
          <LangToggle />
          <ThemeToggle />
        </div>
      </div>

      <div className="flex-1 flex items-start sm:items-center justify-center px-4 pb-10">
        <div className="w-full max-w-md rounded-2xl border border-card-border bg-card p-7 sm:p-8 shadow-lg">
          <h1 className="font-display text-xl font-bold mb-1">{t.title}</h1>
          <p className="text-sm leading-relaxed mb-6 text-muted-foreground">{t.subtitle}</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium mb-1.5">{t.email}</label>
              <div className="relative">
                <Mail className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input id="login-email" type="email" value={email} onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                  className="w-full rounded-lg border border-input bg-card ps-9 pe-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring transition-all" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="text-sm font-medium">{t.password}</label>
                <button type="button" className="text-xs font-medium text-muted-foreground hover:text-foreground hover:underline">{t.forgot}</button>
              </div>
              <div className="relative">
                <Lock className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input id="login-password" type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password" placeholder="••••••••"
                  className="w-full rounded-lg border border-input bg-card ps-9 pe-10 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring transition-all" />
                <button type="button" onClick={() => setShowPw(s => !s)} aria-label="Toggle password visibility"
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="flex items-center gap-2 text-xs text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-300/30 rounded-lg px-3 py-2">
                <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />{error}
              </div>
            )}

            {notice && (
              <div role="status" className="flex items-start gap-2 text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-300/30 rounded-lg px-3 py-2.5 leading-relaxed">
                <Clock3 className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />{notice}
              </div>
            )}

            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}
                className="w-4 h-4 rounded accent-current" />
              <span className="text-sm text-muted-foreground">{t.remember}</span>
            </label>

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all disabled:opacity-70 bg-primary text-primary-foreground hover:bg-primary/90">
              {loading
                ? <><RefreshCw className="w-4 h-4 animate-spin" />{t.signingIn}</>
                : <>{t.signin}<ArrowRight className={`w-4 h-4 ${isAr ? "rotate-180" : ""}`} /></>}
            </button>
          </form>

          <p className="text-sm mt-5 pt-4 border-t border-border text-muted-foreground text-center">
            {t.noAccount}{" "}
            <Link href="/register" className="font-semibold text-foreground hover:underline">{t.register}</Link>
          </p>
        </div>
      </div>

      <footer className="flex items-center justify-center gap-1.5 pb-5 text-[11px] text-muted-foreground/70">
        <Lock className="w-3 h-3" />{t.secure}
      </footer>
    </div>
  );
}
