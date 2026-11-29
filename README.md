# Atlas Web

React + TypeScript web client for **Atlas** — a financial-identity and funding platform for SMEs in Jordan. Five role-based portals (SME, Bank, Investor, Government, Admin), a marketing site, full Arabic/English with RTL, and light/dark themes.

**Live:** https://atlas-web-2a4.pages.dev

> **Hackathon team project (JoPACC Fintech Rally 2026)** — Lead Developer: built the web and Android apps end to end.
> Team credit: the backend, AI services, and the document-extraction and registration features were built together with my hackathon teammates.

Companion app: [Atlas Android](https://github.com/ramaalsheikha/atlas-android-app). The backend lives in a separate private team repository.

---

## Screenshots

| | |
|---|---|
| **Landing** — marketing site | ![Landing](docs/screenshots/01-landing.png) |
| **SME Dashboard** — KPI cards, recommended actions | ![SME Dashboard](docs/screenshots/02-sme-dashboard.png) |
| **Financial Identity** — deterministic scores + AI insight | ![Financial Identity](docs/screenshots/03-financial-identity.png) |
| **Matching + AI** — match %, per-criterion, "why matched / what to improve" | ![Matching](docs/screenshots/04-matching-ai.png) |
| **Bank AI Credit Memo** — borrower summary, covenants, risks, recommendation (editable, EN/AR) | ![Credit Memo](docs/screenshots/05-credit-memo-ai.png) |
| **Government Impact** — real aggregates by governorate, sector, jobs, women/youth-led | ![Gov Impact](docs/screenshots/06-gov-impact.png) |
| **Arabic + RTL** — full mirror, IBM Plex Sans Arabic | ![Arabic RTL](docs/screenshots/07-arabic-rtl.png) |

---

## Branding

Design tokens live in `src/index.css`.

| Token | Hex | Role |
|---|---|---|
| Midnight Ink | `#0A0C10` | primary / dark surface (35%) |
| Graphite | `#2A2E37` | secondary (20%) |
| Pure White | `#FFFFFF` | surface (30%) |
| Warm Gold | `#C9A24B` | signature accent (8%) |
| Deep Emerald | `#0F5132` | success / finance (5%) |
| Electric Blue | `#2F5EFF` | rare highlight (2%) |

- **Type:** Space Grotesk (display, numbers/stats) · Inter (UI/body) · IBM Plex Sans Arabic (Arabic).
- **Logo:** `public/favicon.svg` — ink rounded square, white 2px-stroke rising line, single gold accent node (2px stroke, rounded joins, one gold node — the icon rule).
- **Voice:** clear, precise, calm — infrastructure, not sales.
- Light + dark themes; Arabic is full RTL via logical properties (not per-component flips).

---

## Stack

| | |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite |
| Routing | wouter |
| Data | TanStack Query (react-query) against the Atlas REST API |
| UI | Radix UI primitives + Tailwind-style tokens, shadcn-style components |
| Charts | Recharts |
| i18n | custom provider (`src/lib/i18n.tsx`), EN + AR, RTL via logical properties |
| Brand | Ink `#0A0C10`, Gold `#C9A24B`, Emerald `#0F5132`; Space Grotesk + Inter + IBM Plex Sans Arabic |

Single-page app; API base URL in `src/lib/api.ts` (`VITE_API_BASE_URL`, defaults to the Render backend in prod / `localhost:5269` in dev).

---

## Run locally

```bash
npm install
npm run dev        # http://localhost:5199 (or the port Vite prints)
npm run typecheck  # tsc --noEmit
npm run build      # typecheck + production build
```

Point at a local backend:

```bash
VITE_API_BASE_URL=http://localhost:5269 npm run dev
```

Login and data need the Atlas backend (a separate private team repository). Without `VITE_API_BASE_URL`, production builds use the deployed demo backend.

---

## Structure

```
src/
  api/          index.ts (hooks) + types.ts (all API types)
  pages/        one file per screen; sme/ bank/ gov/ investor/ admin/ marketing/
  components/   dialogs (financial-form, esg-wizard, carbon-form, document-upload) + ui/ primitives
  lib/          api.ts (fetch + auth), i18n.tsx, translations/, theme.ts
  context/      role-context (auth + active role)
```

Auth: JWT stored in `sessionStorage`; role decoded from the token drives which portal renders.

---

## Portals & pages

| Portal | Pages |
|---|---|
| **SME** | dashboard, company 360 (profile / financial / ESG / carbon / applications / documents tabs), matched deals, marketplace, applications, documents, KYB center, funding readiness, AI advisor |
| **Bank** | dashboard, SME discovery, review queue, portfolio, AI credit memo |
| **Government** | dashboard, impact dashboard, programs, 10-step program builder |
| **Investor** | dashboard, kanban pipeline, copilot |
| **Admin** | dashboard, users, verification center, audit log, system monitor |
| **Marketing** | landing + `/banks` `/government` `/investors` |

---

## Feature usage & how to test each

Start backend + web, then log in per role. Create SME/Bank/Gov/Investor accounts via the signup pages.

| Feature | Where | How to test |
|---|---|---|
| **AI feature flag** | whole app | Set backend `Ai__Enabled=false` → AI panels/buttons disappear (reads `GET /api/config`). Set `true` → they return. |
| **Financial Identity + AI insight** | SME → Company → Financial tab | Click **Generate Financial Identity**, enter figures (optional current assets/liabilities for precise liquidity) → scores render; AI writes an insight card. Toggle language → Arabic insight shows. |
| **Matching + AI why-matched** | SME → Matched Deals | Cards show match % + per-criterion pass/fail. Click **Why matched?** → AI panel explains match + improvements; switch to Arabic → panel is Arabic. |
| **Apply** | SME → Marketplace → an opportunity | Fill amount + purpose → **Apply** → redirected to the application; status `submitted`. |
| **Applications lifecycle** | SME → Applications / Bank → Applications | As bank: move submitted → under_review → approved (with amount). SME gets notifications; status updates live. |
| **AI Credit Memo** | Bank → application → Credit Memo → **AI Credit Memo** tab | Click **Generate** → borrower summary, covenants, key risks, recommendation appear in 4 editable boxes. EN/عربي toggle. Print. |
| **ESG estimator** | SME → Company header + ESG tab | Badge shows indicative ESG grade (`· est.` until a full assessment). ESG tab (no assessment) shows Scope 1/2/3 estimate. Run the ESG wizard → badge switches to the confirmed grade. |
| **Carbon** | SME → Company → Carbon tab | Open the carbon form, enter Scope 1/2/3 line items → totals + history chart. |
| **KYB documents** | SME → Verification (KYB) | Each slot has a working uploader; upload a file → slot flips to pending; admin verifies → slot goes green and verification % rises. |
| **Government impact** | Gov → Impact | Aggregates from real applications (governorate, sector, jobs, women-led/youth-led). |
| **Investor pipeline** | Investor → Pipeline | Drag/move a company across kanban stages; changes persist. |
| **Admin** | Admin → Users / Verification / Audit | Suspend a user; approve an account; audit log lists AI calls (`ai.*`) and status changes. |
| **i18n + RTL** | top bar EN/ع toggle | Whole UI flips to Arabic RTL; refresh persists (localStorage). |

Type safety: `npm run typecheck` must pass; CI (`.github/workflows/ci.yml`) runs the typecheck and production build on every push.

---

## Deploy

Static build (`npm run build` → `dist/`), hosted on Cloudflare Pages. `public/_redirects` sends all routes to the SPA.

---

## Author

Rama Alsheikha — Lead Developer (web and Android).
