export interface JwtSession {
  role: string | null;
  accountId: number | null;
  email: string | null;
  exp: number | null;
}

function decodePayload(token: string): Record<string, unknown> | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = decodeURIComponent(
      atob(padded)
        .split("")
        .map(c => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join(""),
    );
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function firstClaim(payload: Record<string, unknown>, keys: string[]): unknown {
  for (const key of keys) {
    const exact = payload[key];
    if (exact !== undefined && exact !== null) return exact;
    const match = Object.keys(payload).find(k => k.toLowerCase() === key.toLowerCase() || k.toLowerCase().endsWith(`/${key.toLowerCase()}`));
    if (match && payload[match] !== undefined && payload[match] !== null) return payload[match];
  }
  return null;
}

export function parseJwt(token: string): JwtSession | null {
  const payload = decodePayload(token);
  if (!payload) return null;

  const roleClaim = firstClaim(payload, ["role", "accountType", "roles"]);
  const role = Array.isArray(roleClaim) ? String(roleClaim[0]) : roleClaim != null ? String(roleClaim) : null;

  const idClaim = firstClaim(payload, ["accountId", "nameid", "sub", "id"]);
  const accountId = idClaim != null && !Number.isNaN(Number(idClaim)) ? Number(idClaim) : null;

  const emailClaim = firstClaim(payload, ["email", "emailaddress"]);
  const email = emailClaim != null ? String(emailClaim) : null;

  const expClaim = payload["exp"];
  const exp = typeof expClaim === "number" ? expClaim : null;

  return { role, accountId, email, exp };
}

export function isExpired(session: JwtSession): boolean {
  return session.exp !== null && session.exp * 1000 <= Date.now();
}
