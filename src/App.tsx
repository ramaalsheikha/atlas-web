import { Switch, Route, Router as WouterRouter, Link, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  LayoutDashboard, Building2, Store, Briefcase,
  FileText, Bell, X, ChevronDown, Shield,
  Brain, Globe, Users, TrendingUp, LogOut, User,
} from "lucide-react";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Companies from "@/pages/companies";
import CompanyDetail from "@/pages/company-detail";
import NewCompany from "@/pages/new-company";
import Marketplace from "@/pages/marketplace";
import MarketplaceDetail from "@/pages/marketplace-detail";
import Applications from "@/pages/applications";
import ApplicationDetail from "@/pages/application-detail";
import BankDashboard from "@/pages/bank/bank-dashboard";
import BankApplications from "@/pages/bank/bank-applications";
import SmeDashboard from "@/pages/sme/sme-dashboard";
import SmeKyb from "@/pages/sme/sme-kyb";
import SmeAdvisor from "@/pages/sme/sme-advisor";
import OwnerProfile from "@/pages/owner-profile";
import DealRoom from "@/pages/deals/deal-room";
import GovDashboard from "@/pages/gov/gov-dashboard";
import GovImpact from "@/pages/gov/gov-impact";
import GovProgramBuilder from "@/pages/gov/gov-program-builder";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import GovPrograms from "@/pages/gov/gov-programs";
import Landing from "@/pages/marketing/landing";
import AdminUsers from "@/pages/admin/admin-users";
import AdminVerification from "@/pages/admin/admin-verification";
import AdminSystem from "@/pages/admin/admin-system";
import { lazy, Suspense, useState } from "react";
import { useListNotifications, getListNotificationsQueryKey, useMarkNotificationRead, useMyCompanyId } from "@/api";
import { useQueryClient } from "@tanstack/react-query";
import { RoleProvider, useRole, type UserRole } from "@/context/role-context";
import { I18nProvider, useI18n, type TranslationKey } from "@/lib/i18n";
import { ThemeToggle, LangToggle } from "@/components/theme-lang-toggle";

const Banks = lazy(() => import("@/pages/marketing/banks"));
const Government = lazy(() => import("@/pages/marketing/government"));
const FundingInstitutions = lazy(() => import("@/pages/marketing/funding-institutions"));

const queryClient = new QueryClient();

function Wordmark() {
  return (
    <div className="flex items-center gap-2">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6,16 L8.4,14 L10.4,14.8 L12.4,11.6 L14.4,12.4 L16.4,9.2 L18,8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="18" cy="8" r="1.6" fill="#C9A24B" />
      </svg>
      <span className="font-display font-bold text-base tracking-tight text-white">
        ATLAS<span className="text-sidebar-primary">.</span>
      </span>
    </div>
  );
}

function NotificationPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data: notifications } = useListNotifications({ query: { queryKey: getListNotificationsQueryKey() } });
  const markRead = useMarkNotificationRead();
  const qc = useQueryClient();
  const { t } = useI18n();

  const TYPE_COLORS: Record<string, string> = {
    success: "bg-emerald-50 dark:bg-emerald-900/40 border-s-2 border-emerald-600 dark:border-emerald-300",
    error: "bg-red-50 dark:bg-red-900/40 border-s-2 border-red-500 dark:border-red-300",
    warning: "bg-amber-50 dark:bg-amber-900/40 border-s-2 border-amber-500 dark:border-amber-300",
    info: "bg-blue-50 dark:bg-blue-900/40 border-s-2 border-blue-500 dark:border-blue-300",
  };

  if (!open) return null;
  return (
    <div className="absolute top-14 end-0 z-50 w-96 bg-popover border border-border rounded-xl shadow-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="font-semibold text-sm">{t("common_notifications")}</h3>
        <button onClick={onClose} aria-label={t("common_close")} className="text-muted-foreground hover:text-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="max-h-96 overflow-y-auto divide-y divide-border/50">
        {!notifications || notifications.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground text-sm">{t("common_no_notifications")}</div>
        ) : notifications.map(n => (
          <div
            key={n.id}
            className={`p-3 cursor-pointer hover:bg-muted/40 transition-colors ${n.read ? "opacity-60" : ""}`}
            onClick={() => {
              if (!n.read) {
                markRead.mutate({ id: n.id, data: { read: true } }, {
                  onSuccess: () => qc.invalidateQueries({ queryKey: getListNotificationsQueryKey() })
                });
              }
            }}
          >
            <div className={`rounded p-2 ${TYPE_COLORS[n.type] ?? ""}`}>
              <p className="text-xs font-semibold text-foreground">{n.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{n.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const ROLE_META: Record<UserRole, { label: TranslationKey; badge: string; initials: string }> = {
  admin: { label: "role_admin", badge: "ADMIN", initials: "PA" },
  bank: { label: "role_bank", badge: "BANK", initials: "BO" },
  sme: { label: "role_sme", badge: "COMPANY", initials: "SO" },
  investor: { label: "role_investor", badge: "INVEST", initials: "IV" },
  gov: { label: "role_gov", badge: "GOV", initials: "GF" },
};

type NavItem = { href: string; label: TranslationKey; icon: React.ElementType };

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "nav_dashboard", icon: LayoutDashboard },
  { href: "/companies", label: "nav_companies", icon: Building2 },
  { href: "/marketplace", label: "nav_marketplace", icon: Store },
  { href: "/applications", label: "nav_applications", icon: Briefcase },
  { href: "/admin/users", label: "nav_user_management", icon: Users },
  { href: "/admin/verification", label: "nav_verification_center", icon: Shield },
  { href: "/admin/system", label: "nav_system_monitor", icon: TrendingUp },
];

const BANK_NAV: NavItem[] = [
  { href: "/bank", label: "nav_dashboard", icon: LayoutDashboard },
  { href: "/marketplace", label: "nav_funding_marketplace", icon: Store },
  { href: "/bank/programs", label: "nav_programmes", icon: Briefcase },
  { href: "/bank/applications", label: "nav_applications", icon: FileText },
];

const GOV_NAV: NavItem[] = [
  { href: "/gov", label: "nav_dashboard", icon: LayoutDashboard },
  { href: "/gov/impact", label: "nav_impact_dashboard", icon: Globe },
  { href: "/gov/programs", label: "nav_programmes", icon: Briefcase },
  { href: "/bank/applications", label: "nav_applications", icon: FileText },
  { href: "/marketplace", label: "nav_funding_marketplace", icon: Store },
];

function smeNav(companyId: number | undefined): NavItem[] {
  return [
    { href: "/sme", label: "nav_dashboard", icon: LayoutDashboard },
    ...(companyId != null ? [{ href: `/companies/${companyId}`, label: "nav_company_profile" as TranslationKey, icon: Building2 }] : []),
    { href: "/sme/owner-profile", label: "nav_owner_profile", icon: User },
    { href: "/sme/kyb", label: "nav_kyb", icon: Shield },
    { href: "/marketplace", label: "nav_funding_marketplace", icon: Store },
    { href: "/sme/advisor", label: "nav_ai_advisor", icon: Brain },
  ];
}

type PreviewPortal = { id: string; role: UserRole; label: TranslationKey; providerLabel?: string };

const PREVIEW_PORTALS: PreviewPortal[] = [
  { id: "admin", role: "admin", label: "role_admin" },
  { id: "bank", role: "bank", label: "role_bank" },
  { id: "sme", role: "sme", label: "role_sme" },
  { id: "gov", role: "gov", label: "role_gov", providerLabel: "Government Fund" },
  { id: "funding", role: "gov", label: "role_funding", providerLabel: "Funding Institution" },
];

function DevRoleSwitcher() {
  const { role, providerLabel, setRole } = useRole();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  if (!import.meta.env.DEV) return null;

  const activePortal =
    PREVIEW_PORTALS.find(p => p.role === role && (!p.providerLabel || p.providerLabel === providerLabel))
    ?? PREVIEW_PORTALS.find(p => p.role === role);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-sidebar-border hover:bg-sidebar-accent transition-colors"
      >
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sidebar-accent text-sidebar-primary">DEV</span>
        <span className="flex-1 text-start text-xs font-medium text-sidebar-foreground">{t(activePortal?.label ?? ROLE_META[role].label)}</span>
        <ChevronDown className={`w-3 h-3 text-sidebar-foreground/50 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute bottom-full left-0 right-0 mb-1 bg-popover border border-border rounded-lg shadow-xl overflow-hidden z-50">
          <div className="p-2">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider px-2 pb-1.5">Preview portal</p>
            {PREVIEW_PORTALS.map(portal => {
              const active = activePortal?.id === portal.id;
              return (
                <button
                  key={portal.id}
                  onClick={() => { setRole(portal.role, portal.providerLabel); setOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-md text-start transition-colors hover:bg-muted/50 ${active ? "bg-accent" : ""}`}
                >
                  <span className="text-xs font-medium text-foreground">{t(portal.label)}</span>
                  {active && <span className="ms-auto w-1.5 h-1.5 rounded-full bg-ring" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  const [location, navigate] = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);
  const { role, email, logout, providerLabel } = useRole();
  const { t } = useI18n();
  const companyId = useMyCompanyId();
  const { data: notifications } = useListNotifications({ query: { queryKey: getListNotificationsQueryKey() } });
  const unreadCount = notifications?.filter(n => !n.read).length ?? 0;

  const navItems =
    role === "bank" ? BANK_NAV :
    role === "sme" ? smeNav(companyId) :
    role === "gov" ? GOV_NAV : ADMIN_NAV;
  const roleMeta = ROLE_META[role];
  const roleLabel = role === "gov" ? providerLabel : t(roleMeta.label);
  const roleBadge = role === "gov" && providerLabel === "Funding Institution" ? "FI" : roleMeta.badge;

  const isActive = (href: string) => {
    if (href === "/admin" || href === "/bank" || href === "/sme" || href === "/gov") return location === href;
    return location.startsWith(href);
  };

  const activeNav = navItems.find(item => isActive(item.href));
  const breadcrumb = activeNav
    ? t(activeNav.label)
    : location.split("/").filter(Boolean).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" / ");

  function handleLogout() {
    logout();
    queryClient.clear();
    navigate("/login");
  }

  return (
    <div className="h-screen overflow-hidden flex w-full bg-background">
      <aside className="w-56 border-e border-sidebar-border bg-sidebar flex-col hidden md:flex flex-shrink-0">
        <div className="h-14 flex items-center px-4 border-b border-sidebar-border justify-between">
          <Wordmark />
          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded border border-sidebar-border text-sidebar-foreground/70">
            {roleBadge}
          </span>
        </div>

        <nav className="relative flex-1 p-3 overflow-y-auto" aria-label="Primary">
          <span aria-hidden="true" className="absolute top-4 bottom-4 start-[22px] w-px bg-sidebar-border" />
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-3 ps-6 pe-3 py-2 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-sidebar-accent text-sidebar-primary font-medium"
                    : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute start-[6px] w-2 h-2 rounded-full transition-all ${
                    active ? "bg-sidebar-primary scale-125" : "bg-sidebar-foreground/25"
                  }`}
                />
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {t(item.label)}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-sidebar-border space-y-2">
          <DevRoleSwitcher />
          <div className="flex items-center gap-2 px-3 py-2">
            <div className="w-7 h-7 rounded-full bg-sidebar-accent flex items-center justify-center flex-shrink-0">
              <span className="text-[10px] font-bold text-sidebar-primary">{roleMeta.initials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-sidebar-foreground leading-tight">{roleLabel}</p>
              {email && <p className="text-[10px] text-sidebar-foreground/50 leading-tight truncate">{email}</p>}
            </div>
            <button
              onClick={handleLogout}
              aria-label={t("common_sign_out")}
              className="p-1.5 rounded-md text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4 sm:px-6 flex-shrink-0 relative">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-xs font-semibold px-2 py-0.5 rounded border border-border text-muted-foreground">{roleLabel}</span>
            <span className="text-muted-foreground">/</span>
            <span className="font-medium text-foreground text-sm capitalize">{breadcrumb}</span>
          </div>
          <div className="flex items-center gap-3">
            <LangToggle />
            <ThemeToggle />
            <button
              className="relative p-1.5 text-muted-foreground hover:text-foreground transition-colors"
              aria-label={t("common_notifications")}
              onClick={() => setNotifOpen(o => !o)}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -end-0.5 w-4 h-4 bg-ring rounded-full text-[10px] font-bold text-ink flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <span className="text-xs font-bold text-primary-foreground">{roleMeta.initials}</span>
            </div>
          </div>
          <NotificationPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
          <span
            key={location}
            aria-hidden="true"
            className="route-rail absolute bottom-0 inset-x-0 h-0.5"
          />
        </header>

        <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          <div key={location} className="page-enter">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

const PORTAL_ACCESS: Array<{ prefix: string; roles: UserRole[] }> = [
  { prefix: "/admin", roles: ["admin"] },
  { prefix: "/gov", roles: ["gov", "admin"] },
  { prefix: "/sme", roles: ["sme", "admin"] },
  { prefix: "/bank", roles: ["bank", "gov", "admin"] },
];

function portalHome(role: UserRole): string {
  if (role === "investor") return "/login";
  return role === "admin" ? "/admin" : `/${role}`;
}

function canAccess(location: string, role: UserRole): boolean {
  const rule = PORTAL_ACCESS.find(r => location === r.prefix || location.startsWith(`${r.prefix}/`));
  return rule ? rule.roles.includes(role) : true;
}

function Router() {
  const { authenticated, role } = useRole();
  const [location] = useLocation();

  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/banks">
        {() => (
          <Suspense fallback={null}>
            <Banks />
          </Suspense>
        )}
      </Route>
      <Route path="/government">
        {() => (
          <Suspense fallback={null}>
            <Government />
          </Suspense>
        )}
      </Route>
      <Route path="/funding-institutions">
        {() => (
          <Suspense fallback={null}>
            <FundingInstitutions />
          </Suspense>
        )}
      </Route>
      <Route path="/investors">{() => <Redirect to="/" />}</Route>
      <Route path="/login" component={Login} />
      <Route path="/register">{() => <Register />}</Route>
      <Route path="/register/sme">{() => <Register initialTab="company" />}</Route>
      <Route path="/register/company">{() => <Register initialTab="company" />}</Route>
      <Route path="/register/government">{() => <Register initialTab="government" />}</Route>
      <Route path="/register/funding-institution">{() => <Register initialTab="funding" />}</Route>
      <Route path="/register/bank">{() => <Register initialTab="bank" />}</Route>
      <Route path="/register/investor">{() => <Redirect to="/register" />}</Route>
      <Route path="/portal-selection">{() => <Redirect to="/login" />}</Route>
      <Route path="/login/:portal">{() => <Redirect to="/login" />}</Route>

      <Route>
        {() => {
          if (!authenticated) return <Redirect to="/login" />;
          if (!canAccess(location, role)) return <Redirect to={portalHome(role)} />;
          return (
            <Layout>
              <Switch>
                <Route path="/admin" component={Dashboard} />
                <Route path="/companies/new" component={NewCompany} />
                <Route path="/companies/:id" component={CompanyDetail} />
                <Route path="/companies" component={Companies} />
                <Route path="/marketplace/:id" component={MarketplaceDetail} />
                <Route path="/marketplace" component={Marketplace} />
                <Route path="/applications/:id" component={ApplicationDetail} />
                <Route path="/applications" component={Applications} />
                <Route path="/analytics">{() => <Redirect to="/admin" />}</Route>

                <Route path="/bank/programs/new" component={GovProgramBuilder} />
                <Route path="/bank/programs" component={GovPrograms} />
                <Route path="/bank/applications" component={BankApplications} />
                <Route path="/bank/applications/:id" component={ApplicationDetail} />
                <Route path="/bank/credit-memo/:id">{() => <Redirect to="/bank/applications" />}</Route>
                <Route path="/bank/deals/:id" component={DealRoom} />
                <Route path="/bank" component={BankDashboard} />
                <Route path="/sme/deals/:id" component={DealRoom} />
                <Route path="/gov/deals/:id" component={DealRoom} />

                <Route path="/sme/advisor" component={SmeAdvisor} />
                <Route path="/sme/kyb" component={SmeKyb} />
                <Route path="/sme/owner-profile" component={OwnerProfile} />
                <Route path="/sme/applications" component={Applications} />
                <Route path="/sme" component={SmeDashboard} />

                <Route path="/gov/programs/new" component={GovProgramBuilder} />
                <Route path="/gov/programs" component={GovPrograms} />
                <Route path="/gov/impact" component={GovImpact} />
                <Route path="/gov" component={GovDashboard} />

                <Route path="/admin/users" component={AdminUsers} />
                <Route path="/admin/verification" component={AdminVerification} />
                <Route path="/admin/system" component={AdminSystem} />

                <Route component={NotFound} />
              </Switch>
            </Layout>
          );
        }}
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <I18nProvider>
          <RoleProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </RoleProvider>
        </I18nProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
