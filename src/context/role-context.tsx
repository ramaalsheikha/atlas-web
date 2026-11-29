import { createContext, useContext, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiPost, clearToken, getToken, setRefreshToken, setToken } from "@/lib/api";
import { isExpired, parseJwt } from "@/lib/jwt";
import type { LoginResponse } from "@/api/types";

export type UserRole = "admin" | "bank" | "sme" | "investor" | "gov";

interface Session {
  role: UserRole;
  accountId: number | null;
  email: string | null;
  providerLabel: string;
}

export type AccountStatus = "verified" | "pending" | "rejected" | "suspended" | "unknown";

export interface LoginResult extends Session {
  accountStatus: AccountStatus;
}

interface RoleContextValue {
  role: UserRole;
  accountId: number | null;
  email: string | null;
  providerLabel: string;
  authenticated: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => void;
  setRole: (r: UserRole, label?: string) => void;
}

export function mapAccountStatus(value: number | undefined): AccountStatus {
  switch (value) {
    case 1: return "verified";
    case 2: return "pending";
    case 3: return "rejected";
    case 4: return "suspended";
    default: return "unknown";
  }
}

export function mapRoleClaim(claim: string | null): UserRole {
  const value = (claim ?? "").toLowerCase();
  if (value.includes("bank")) return "bank";
  if (value.includes("invest")) return "investor";
  if (value.includes("funding") || value === "6") return "gov";
  if (value.includes("gov")) return "gov";
  if (value.includes("admin")) return "admin";
  return "sme";
}

export function mapProviderLabel(claim: string | null): string {
  const value = (claim ?? "").toLowerCase();
  if (value.includes("bank")) return "Bank";
  if (value.includes("funding") || value === "6") return "Funding Institution";
  if (value.includes("gov")) return "Government Fund";
  if (value.includes("invest")) return "Investor";
  if (value.includes("admin")) return "Platform Admin";
  return "Company";
}

function providerLabelForRole(role: UserRole): string {
  switch (role) {
    case "bank": return "Bank";
    case "gov": return "Government Fund";
    case "investor": return "Investor";
    case "admin": return "Platform Admin";
    default: return "Company";
  }
}

function sessionFromToken(token: string | null): Session | null {
  if (!token) return null;
  const parsed = parseJwt(token);
  if (!parsed || isExpired(parsed)) return null;
  return {
    role: mapRoleClaim(parsed.role),
    accountId: parsed.accountId,
    email: parsed.email,
    providerLabel: mapProviderLabel(parsed.role),
  };
}

const RoleContext = createContext<RoleContextValue>({
  role: "sme",
  accountId: null,
  email: null,
  providerLabel: "Company",
  authenticated: false,
  login: () => Promise.reject(new Error("Auth provider missing")),
  logout: () => {},
  setRole: () => {},
});

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => sessionFromToken(getToken()));
  const [devRole, setDevRole] = useState<UserRole | null>(null);
  const [devLabel, setDevLabel] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const value = useMemo<RoleContextValue>(() => {
    async function login(email: string, password: string): Promise<LoginResult> {
      const res = await apiPost<LoginResponse>("/api/Auth/login", { email, password });
      if (!res?.token) throw new Error("Login response did not include a token");
      const parsed = parseJwt(res.token);
      const next: Session = {
        role: mapRoleClaim(parsed?.role ?? null),
        accountId: parsed?.accountId ?? res.accountId ?? null,
        email: parsed?.email ?? res.email ?? email,
        providerLabel: mapProviderLabel(parsed?.role ?? null),
      };
      const accountStatus = mapAccountStatus(res.accountStatus);
      if (accountStatus === "pending" || accountStatus === "rejected" || accountStatus === "suspended") {
        clearToken();
        setSession(null);
        return { ...next, accountStatus };
      }
      setToken(res.token);
      if (res.refreshToken) setRefreshToken(res.refreshToken);
      setDevRole(null);
      setDevLabel(null);
      queryClient.clear();
      setSession(next);
      return { ...next, accountStatus };
    }

    function logout() {
      clearToken();
      setDevRole(null);
      setDevLabel(null);
      queryClient.clear();
      setSession(null);
    }

    function setRole(r: UserRole, label?: string) {
      if (!import.meta.env.DEV) return;
      setDevRole(r);
      setDevLabel(label ?? null);
    }

    const effectiveRole = devRole ?? session?.role ?? "sme";
    return {
      role: effectiveRole,
      accountId: session?.accountId ?? null,
      email: session?.email ?? null,
      providerLabel: devRole
        ? devLabel ?? providerLabelForRole(devRole)
        : session?.providerLabel ?? providerLabelForRole(effectiveRole),
      authenticated: session !== null,
      login,
      logout,
      setRole,
    };
  }, [session, devRole, devLabel, queryClient]);

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  return useContext(RoleContext);
}
