# MyDispatch – Vollständige Systembeschreibung (Stand: 9. Dezember 2025)

## 1) Produkt & Zielgruppe

- **MyDispatch** ist eine deutschsprachige SaaS-Plattform für Taxi-, Mietwagen- und Chauffeurunternehmen.
- Multi-Tenant by Design: jeder Mandant = eigene `company_id`, strikt isoliert (Middleware → API → RLS).
- Betriebsumgebung: **Vercel** (Frontend) + **Supabase** (Auth, DB, Storage, Functions) + **Stripe** (Billing) + **HuggingFace** (AI-Funktionen).

## 2) Tech-Stack & Kernbibliotheken

- **Next.js 16 (App Router)**, **React 19**, **TypeScript 5**, **Tailwind CSS 4**, **shadcn/ui**.
- **Supabase**: Auth, Postgres mit RLS, Storage, Edge Functions, Realtime.
- **Stripe**: Abrechnung, Subscription-Status wird in Middleware erzwungen (außer Master-Account `nexify.login@gmail.com`).
- **AI**: HuggingFace (Text/Embeddings), MCP-Server für Supabase & HuggingFace.

## 3) Sicherheits- & Mandantenarchitektur (Defense-in-Depth)

1. **Middleware (`middleware.ts`)**: prüft Login + Subscription-Status; Master-Account bypass. Auth-Seiten müssen `export const dynamic = 'force-dynamic'` haben.
2. **API-Routes (`app/api/**`)**: Auth erzwingen, `company_id` immer aus Profil laden, nie aus Request übernehmen; Rollen prüfen.
3. **RLS (Postgres)**: Jede Tabelle filtert auf `company_id` aus `profiles.id = auth.uid()`. Templates in `docs/SUPABASE_RLS_POLICIES.md`.

## 4) Wichtige Verzeichnisstruktur (Top-Level)

- `app/` – Next.js App Router Routen (Server Components default). Auth-pflichtige Seiten mit `force-dynamic`.
- `components/` – UI & Feature-Komponenten (Client Components mit `'use client'`).
- `lib/` – Services, Utils (z.B. `supabase/server.ts`, `stripe.ts`, `subscription-server.ts`).
- `hooks/` – React Hooks (z.B. `useSupabase`, `useAuth`).
- `config/` – Konfigurationen (MCP, JWT, Email-Templates, Design Tokens).
- `docs/` – Architektur-, Sicherheits- und Betriebsdokumentation (siehe Abschnitt 5).
- `templates/` – Supabase Auth E-Mail-Templates.
- `supabase/` – Functions, Migrations, Templates (falls vorhanden).
- `e2e/` – Playwright-Tests.

## 5) Dokumentation – Hauptablageorte

- **Einstieg**: `docs/INDEX.md`, `docs/DOCUMENTATION_SUMMARY.md`.
- **Architektur**: `docs/ARCHITECTURE_MASTER.md`, `docs/DEPENDENCY_MAPPING.md`, `docs/ADVANCED_DEPENDENCY_DIAGRAMS.md`.
- **Security & Multi-Tenant**: `docs/SUPABASE_RLS_POLICIES.md`, `.github/copilot-instructions.md` (Pflicht für Agents), `docs/REALTIME_PATTERNS.md`.
- **Auth & JWT**: `docs/JWT_KEYS_INDEX.md`, `docs/JWT_KEYS_MIGRATION_GUIDE.md`, `docs/JWT_KEYS_DASHBOARD_CHECKLIST.md`, `config/supabase-jwt-config.ts`.
- **E-Mail-Templates**: `docs/SUPABASE_EMAIL_TEMPLATES.md`, `templates/supabase-auth/*.html`, `templates/supabase-auth/subjects.json`, `templates/supabase-auth/README.md`.
- **MCP**: `docs/MCP_SERVERS_CONFIGURATION.md`, `config/mcp-supabase.json`, `config/mcp-huggingface.json`, `config/mcp-unified.json`.
- **Stripe & Billing**: `docs/STRIPE_INTEGRATION.md`, `lib/stripe*.ts`.
- **Release/QA**: `docs/BUILD_TEST_DEPLOY.md`, `docs/QUALITY_ASSURANCE.md`, `GO_LIVE_REPORT.md`, `SESSION_15_COMPLETION_CHECKLIST.md`.

## 6) Aktueller Status (ehrlich)

- **Session 15 Checklist**: Status „🟢 READY FOR DEPLOYMENT“ laut `docs/SESSION_15_COMPLETION_CHECKLIST.md`.
- **JWT Migration**: Dokumentation vollständig; manuelle Aktivierung ECC-Key in Supabase noch ausstehend (3-Schritte, 24–48h). Keys: HS256 `d2e565e5-f70a-4236-aa76-0f9464c07972` (Legacy), ES256 `cfd5bd70-8dfa-4f30-ae4a-23f589124cfb` (bereit).
- **E-Mail-Templates**: 13 Templates generiert, müssen im Supabase Dashboard eingespielt werden (Pfad: Auth → Templates).
- **RLS**: Policies dokumentiert, Umsetzung in DB prüfen/ggf. anwenden (Priorität: bookings, customers, drivers, vehicles; dann invoices/payments/profiles; dann companies).
- **MCP**: Configs vorhanden; Env-Vars nötig (`SUPABASE_PROJECT_ID`, `SUPABASE_API_KEY`, `SUPABASE_DB_PASSWORD`, `HUGGINGFACE_API_KEY`).
- **Quality/Lint**: Lint lief teils mit Exit 1 (siehe letzte Terminal-Ausgaben). Phase-7-Validation zuletzt OK (`node scripts/phase-7-validation.js`). Offene Lint/QA-Findings ggf. erneut prüfen.

## 7) Architektur auf einen Blick

- **Frontend**: Next.js 16 App Router, React 19, Tailwind 4, shadcn/ui; PWA-Elemente in `components/pwa/`.
- **Backend (BFF)**: Next.js API Routes in `app/api/**`; Supabase Server-Client via `lib/supabase/server.ts` (immer `await createClient()`) und `dynamic = 'force-dynamic'` auf auth-geschützten Seiten.
- **Auth**: Supabase Auth (OTP, Magic Link, Email/Password). Master-Account Bypass in Middleware. Tokens (bald) ES256.
- **Datenbank**: Postgres (Supabase) mit RLS; zentrale Tabellen laut `docs/DATABASE_SCHEMA.md`; Realtime-Kanäle gemäß `docs/REALTIME_PATTERNS.md`.
- **Payments**: Stripe Subscriptions; Middleware blockt inaktive Subscriptions → `/subscription-required`.
- **AI**: HuggingFace-Modelle für Text/Embeddings; Einsatz z.B. Chat/Smart-Templates.

## 8) Wichtige Konfigurationen

- **JWT**: `config/supabase-jwt-config.ts`, `.env.local` (Platzhalter/Hinweise), Dashboard-Checkliste in `docs/JWT_KEYS_DASHBOARD_CHECKLIST.md`.
- **E-Mail**: `config/supabase-email-templates.ts`, Generator `scripts/generate-email-templates.ts`, Output `templates/supabase-auth/*`.
- **MCP**: `config/mcp-supabase.json`, `config/mcp-huggingface.json`, `config/mcp-unified.json`; Doku `docs/MCP_SERVERS_CONFIGURATION.md`.
- **Design**: `config/design-tokens.ts`, globale Styles in `app/globals.css`.

## 9) Offene/Nächste Schritte (Priorität)

1. **JWT Key umschalten**: ES256 aktivieren, 24–48h warten, HS256 deaktivieren (Dashboard-Checkliste befolgen).
2. **E-Mail-Templates deployen**: 13 HTML + Subjects ins Supabase Auth Dashboard einspielen, Testsenden durchführen.
3. **RLS erzwingen**: Policies aus `docs/SUPABASE_RLS_POLICIES.md` anwenden und Tests pro Tabelle fahren.
4. **Lint/QA**: `pnpm lint`, `pnpm quality:check`, ggf. Fixes; anschließend E2E (`pnpm test:e2e`).
5. **MCP Inbetriebnahme**: Env-Vars setzen, Health-Checks ausführen, Supabase/HuggingFace-Zugriffe testen.

## 10) Wo finde ich was? (Kurzreferenz)

- **Architekturplan**: `docs/ARCHITECTURE_MASTER.md`
- **Abhängigkeiten**: `docs/DEPENDENCY_MAPPING.md`, `docs/ADVANCED_DEPENDENCY_DIAGRAMS.md`
- **API-Routen & Patterns**: `docs/API_EDGE_FUNCTIONS.md`, `docs/COMPONENT_PATTERNS.md`
- **Security**: `.github/copilot-instructions.md`, `docs/SUPABASE_RLS_POLICIES.md`, `docs/REALTIME_PATTERNS.md`
- **Auth/JWT**: `docs/JWT_KEYS_*`, `config/supabase-jwt-config.ts`
- **E-Mail**: `templates/supabase-auth/*`, `docs/SUPABASE_EMAIL_TEMPLATES.md`
- **MCP**: `docs/MCP_SERVERS_CONFIGURATION.md`, `config/mcp-*.json`
- **Stripe**: `docs/STRIPE_INTEGRATION.md`, `lib/stripe*.ts`
- **QA/Release**: `docs/BUILD_TEST_DEPLOY.md`, `docs/QUALITY_ASSURANCE.md`, `docs/SESSION_15_COMPLETION_CHECKLIST.md`

## 11) Kurzfazit

Die Codebasis ist strukturiert, die Dokumentation breitflächig vorhanden. Kritisch bleibt die konsequente Mandanten-Isolation (Middleware → API → RLS) und die anstehende JWT-Key-Umstellung. Mit den aufgeführten nächsten Schritten kann das System produktionsreif betrieben und sicher ausgerollt werden.
