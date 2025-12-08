# MyDispatch - Abhängigkeits-Mapping

**Version:** 2.0.1 | **Datum:** 08.12.2025 | **Status:** 🔄 In Bearbeitung

---

## 📋 Übersicht

Dieses Dokument bildet alle kritischen Abhängigkeiten zwischen Modulen, Komponenten und Services ab. Es dient der:

- **Vollständigen Verstehbarkeit** systemweiter Auswirkungen
- **Abhängigkeits-Verfolgung** bei Änderungen
- **Automatisierten Prüfung** bei Code-Änderungen

---

## 🔗 Kern-Abhängigkeiten

### 1. Auth & Session (Kritisch!)

**Abhängigkeit-Flow:**

```
User Login
  ↓
app/auth/login (Client Component mit 'use client')
  ├─→ lib/supabase/client.ts (Browser Client)
  ├─→ supabase.auth.signInWithPassword()
  └─→ app/auth/callback/route.ts (OAuth Callback)
      ├─→ lib/supabase/server.ts (Server Client)
      ├─→ Session-Cookie setzen
      └─→ Redirect zu /dashboard

Protected Routes (app/dashboard, etc.)
  ↓
middleware.ts (Alle Requests abfangen)
  ├─→ lib/supabase/middleware.ts (@supabase/ssr)
  ├─→ User + Company-ID prüfen
  ├─→ Subscription-Status prüfen (lib/tariff/access-control.ts)
  └─→ Redirect zu /subscription-required wenn inaktiv
```

**Wichtige Dateien:**

- `middleware.ts` - Globaler Auth-Check für ALLE Protected Routes
- `lib/supabase/server.ts` - Für Server Components & API Routes
- `lib/supabase/client.ts` - Für Client Components & Browser

**Abhängig von:**

- `@supabase/ssr` (Session Management)
- `lib/tariff/access-control.ts` (Subscription Prüfung)

---

### 2. Multi-Tenant Isolation (ESSENTIELL!)

**Abhängigkeit-Flow:**

```
Database Schema
  ↓
companies (Master-Tabelle)
  ├─→ id (UUID)
  ├─→ subscription_status
  ├─→ subscription_plan
  └─→ stripe_subscription_id

user_companies (Multi-Tenant Mapping)
  ├─→ user_id → auth.users.id
  ├─→ company_id → companies.id
  └─→ role (owner, admin, dispatcher, driver, customer)

profiles (User-Profile)
  ├─→ id → auth.users.id
  ├─→ company_id (denormalisiert aus user_companies)
  ├─→ role
  └─→ Trigger: set_profile_company_id()

Alle Daten-Tabellen (bookings, drivers, customers, etc.)
  ├─→ company_id (FK zu companies.id)
  ├─→ RLS Policy: WHERE company_id = auth.user.company_id
  └─→ NEVER forget company_id in WHERE clause!
```

**Kritische Fehler vermeiden:**

```typescript
// ❌ FALSCH - Datenleck!
const { data } = await supabase.from('bookings').select('*')

// ✅ RICHTIG - Sicher
const { data } = await supabase.from('bookings').select('*').eq('company_id', userCompanyId)
```

**Abhängig von:**

- Supabase RLS Policies (Database-Level-Security)
- User-Company Zuordnung in `user_companies` Table

---

### 3. Tarif-System (Subscription Limits)

**Abhängigkeit-Flow:**

```
middleware.ts (Auth-Check)
  ↓
lib/tariff/access-control.ts (checkSubscriptionLimit)
  ├─→ Hole company aus DB
  ├─→ Prüfe subscription_plan (starter|business|enterprise)
  ├─→ Zähle aktuelle Ressourcen (drivers, bookings, etc.)
  ├─→ Vergleiche mit Limits aus lib/tariff/tariff-definitions.ts
  └─→ Blockiere bei Überschreitung

Protected Route (z.B. /auftraege)
  ↓
middleware.ts
  ├─→ checkSubscriptionLimit('dispatchers', currentCount)
  └─→ Blockiere bei Limit erreicht → /subscription-required

API Routes (z.B. POST /api/shifts)
  ↓
app/api/shifts/route.ts
  ├─→ checkSubscriptionLimit('shifts', currentCount)
  └─→ Return 403 "Limit reached" wenn überschritten
```

**Tarif-Definitionen:**

```typescript
// lib/tariff/tariff-definitions.ts
{
  starter: { drivers: 3, vehicles: 3, customers: 50, bookings: 100 },
  business: { drivers: -1, vehicles: -1, customers: -1, bookings: -1 },
  enterprise: { custom: true }
}
```

**Abhängig von:**

- `companies.subscription_plan` in DB
- Counter-Queries für Ressourcen
- Middleware Auth (weiß company_id)

**Abhängig VON:**

- `middleware.ts` (wann wird Prüfung durchgeführt)
- `app/api/**` (wo wird Prüfung durchgeführt)

---

### 4. Datenbank-Schema (Kern-Abhängigkeiten)

**Hierarchie:**

```
companies (Basis)
  ├─→ profiles.company_id (user → company)
  ├─→ user_companies (junction table)
  ├─→ bookings.company_id
  ├─→ drivers.company_id
  ├─→ customers.company_id
  ├─→ vehicles.company_id
  ├─→ invoices.company_id
  └─→ ... (alle Tabellen)

bookings (Kern-Geschäftslogik)
  ├─→ customer_id (customers.id)
  ├─→ driver_id (drivers.id)
  ├─→ vehicle_id (vehicles.id)
  ├─→ Status-Flow: pending → confirmed → assigned → in_progress → completed
  └─→ payment_status: pending | paid | overdue | cancelled

invoices (Finanzmodul)
  ├─→ customer_id (customers.id)
  ├─→ booking_id (bookings.id, optional)
  └─→ Status: pending | paid | overdue | cancelled

user_companies (Permissions)
  ├─→ role: owner | admin | dispatcher | driver | customer
  ├─→ permissions: TEXT[] (granulare Kontrolle)
  └─→ Trigger: Syncen mit profiles.role
```

**RLS Policies (Datenbank-Sicherheit):**

```sql
-- Level 1: Company-Isolation
SELECT * FROM bookings WHERE company_id = auth.user.company_id

-- Level 2: Role-basiert
SELECT * FROM bookings WHERE
  company_id = auth.user.company_id
  AND (
    auth.user.role = 'dispatcher'  -- Darf alles sehen
    OR driver_id = auth.user.id     -- Fahrer sieht nur seine Aufträge
  )

-- Level 3: Permission-basiert (Future)
SELECT * FROM bookings WHERE
  company_id = auth.user.company_id
  AND (auth.user.permissions ? 'bookings:read')
```

**Abhängig von:**

- Supabase Project Config
- PostgreSQL Version (13+)
- RLS aktiviert auf ALLEN Tabellen

---

### 5. API Routes & Edge Functions

**Abhängigkeit-Flow:**

```
Client (Browser)
  ├─→ fetch('/api/bookings', { method: 'POST', body: ... })
  └─→ app/api/bookings/route.ts
      ├─→ lib/supabase/server.ts (getUser + Profile)
      ├─→ lib/tariff/access-control.ts (checkLimit)
      ├─→ Datenbank INSERT mit company_id Filter
      └─→ Response mit Validierung + Error Handling

Edge Functions (Supabase)
  ├─→ supabase/functions/ai-chat/
  ├─→ supabase/functions/auth/create-driver/
  └─→ supabase/functions/team/invite/
      ├─→ Webhook-Trigger oder HTTP-Call
      ├─→ Service Role Key für DB-Zugriff
      ├─→ E-Mail versenden (Resend API)
      └─→ Logs in Supabase Dashboard

Stripe Webhooks
  └─→ app/api/billing/webhook/route.ts
      ├─→ stripe.webhooks.constructEvent() (Signatur-Validierung)
      ├─→ Prüfe event.type (checkout.session.completed, etc.)
      ├─→ Update companies.subscription_status + stripe_subscription_id
      └─→ Revalidate /dashboard (ISR)
```

**Abhängig von:**

- `lib/supabase/server.ts` (alle API Routes)
- `lib/tariff/access-control.ts` (Limits prüfen)
- Stripe SDK (Webhook Validierung)
- Supabase Edge Functions Runtime (Deno)

---

### 6. React Components (UI-Rendering)

**Abhängigkeit-Flow:**

```
Server Component (async)
  └─→ app/dashboard/page.tsx
      ├─→ lib/supabase/server.ts (getUser)
      ├─→ Datenbank-Query mit company_id Filter
      ├─→ Daten als Props übergeben
      └─→ Render Client Component

Client Component (interactive)
  └─→ components/bookings/BookingsClient.tsx
      ├─→ 'use client' Directive
      ├─→ useState() für UI-State
      ├─→ lib/supabase/client.ts (API Calls)
      ├─→ React Hook Form + Zod (Validierung)
      ├─→ shadcn/ui Komponenten
      └─→ Sonner Toasts (Notifications)

Styling
  ├─→ Tailwind CSS 4
  ├─→ config/design-tokens.ts (Colors)
  ├─→ components/ui/* (shadcn/ui Base)
  └─→ Primary Color: #343f60 (bg-primary)

Real-Time Updates (Optional)
  └─→ supabase.channel() Subscribe
      ├─→ Listen auf INSERT/UPDATE
      └─→ Auto-Update UI mit neuen Daten
```

**Abhängig von:**

- `lib/supabase/client.ts` (API Calls)
- Tailwind + shadcn/ui (Styling)
- React 19 (State + Hooks)
- Zod + React Hook Form (Form Handling)

---

### 7. E-Mail-System

**Abhängigkeit-Flow:**

```
Trigger Events
  ├─→ Team-Einladung: POST /api/team/invite
  ├─→ Password Reset: Auth UI (Supabase)
  └─→ Booking Confirmation: API Route

Email Service
  └─→ supabase/functions/team/invite/
      ├─→ lib/email/email-service.ts
      ├─→ Resend API (Email Provider)
      ├─→ HTML Template (unified-template.ts)
      └─→ Log in chat_messages Table

Supabase Auth Email Templates
  └─→ Konfiguriert in Supabase Dashboard
      ├─→ Confirm signup
      ├─→ Reset password
      ├─→ Change email
      └─→ Magic link (optional)
  - auth.emails.send() (Supabase Auth)
  - supabase/functions/send-email/ (Edge Function)
  - api/cron/email-sends (Batch-Versand)

Abhängigkeiten:
  - RESEND_API_KEY (optional, in Supabase Secrets)
  - Edge Function "send-email" (muss deployed sein)
```

---

### 5. KI & Bots

```
lib/ai/bots/
  ├── base-bot.ts (Basis-Klasse)
  ├── master-bot.ts (Orchestrator, Gatekeeper)
  ├── system-bot.ts (Auto-Fixes, Optimierungen)
  ├── quality-bot.ts (Code-Qualität)
  ├── prompt-optimization-bot.ts (Prompt-Verbesserung)
  └── index.ts (Export)

Cron-Jobs (API):
  - /api/cron/auto-fix (System-Bot)
  - /api/cron/optimize (System-Bot)
  - /api/cron/prompt-optimize (Prompt-Bot)
  - /api/cron/bot-monitor (Monitoring)

Abhängigkeiten:
  - Hugging Face API (Optional, lib/ai/huggingface.ts)
  - Knowledge-Base (lib/knowledge-base/)
  - lib/logger.ts (Logging)
```

---

### 6. Stripe Integration

```
lib/stripe/
  ├── stripe.ts (Stripe Init)
  ├── stripe-config.ts (Konfiguration)
  ├── stripe-products.ts (Produkt-Mapping)
  └── client.ts (Client Library)

API-Webhooks:
  - /api/billing/webhook/stripe (Handler)
  - Events: checkout.session.completed, customer.subscription.*

App-Flow:
  - components/pricing/ (Pricing-Seite)
  - app/api/checkout/ (Checkout Init)
  - middleware.ts (Subscription-Prüfung)

Abhängigkeiten:
  - STRIPE_SECRET_KEY (Live-Modus)
  - STRIPE_WEBHOOK_SECRET
  - NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
```

---

### 7. Dashboard & Komponenten

```
app/dashboard/
  ├── page.tsx (Main Dashboard)
  ├── MainLayout (Layout mit Sidebar)
  └── Widgets: DashboardTour, FirstStepsWizard, Stats

Abhängige Komponenten:
  components/dashboard/
    ├── DashboardTour.tsx
    ├── FirstStepsWizard.tsx
    ├── StatCard.tsx
    └── ...weitere

Data-Flow:
  1. Authentifizierung (middleware.ts)
  2. Company-ID Laden (lib/supabase/server.ts)
  3. Dashboard-Daten abrufen
  4. Responsive Layout rendern
```

---

### 8. Buchungs-System (Aufträge)

```
app/auftraege/
  ├── page.tsx (List-View)
  ├── [id]/page.tsx (Detail-View)
  └── API: /api/bookings/*

Komponenten:
  components/bookings/
    ├── CreateBookingDialog.tsx
    ├── EditBookingDialog.tsx
    ├── BookingsPageClient.tsx
    └── StatusBadge.tsx

Database-Relationen:
  bookings → customers (foreign key)
  bookings → drivers (zugewiesen)
  bookings → vehicles (optional)

Abhängigkeiten:
  - Tarif-System (Limit: bookings/Monat)
  - Customer-Management
  - Driver-Management
  - Invoice-System (Rechnungsstellung)
```

---

## 🎯 Kritische Abhängigkeits-Ketten

### Änderung in `middleware.ts` betrifft:

1. ✅ Auth-Flow (login/logout)
2. ✅ Protected Routes (alle /dashboard/\*)
3. ✅ Subscription-Prüfung
4. ✅ Tarif-Zugriff
5. ⚠️ Alle API-Middleware
6. ⚠️ Alle Server-Komponenten mit `createServerClient()`

**Folge:** `pnpm lint`, `pnpm build`, `pnpm test:e2e`

---

### Änderung in `lib/tariff/` betrifft:

1. ✅ middleware.ts (Prüfungen)
2. ✅ app/dashboard/\* (Feature-Anzeige)
3. ✅ app/auftraege/\* (Limit-Prüfung)
4. ✅ components/pricing/\* (Tier-Beschreibung)
5. ⚠️ API-Rate-Limits
6. ⚠️ Stripe Checkout

**Folge:** `pnpm validate`, Update `GO_LIVE_AUDIT_REPORT.json`

---

### Änderung in `lib/email/` betrifft:

1. ✅ Auth-E-Mails (signup, password-reset)
2. ✅ Supabase Edge Function (send-email)
3. ✅ Cron-Jobs (batch-email)
4. ✅ API-Responses (Email-Status)
5. ⚠️ Template-Rendering
6. ⚠️ RESEND_API_KEY Verbrauch

**Folge:** Teste mit `supabase functions deploy send-email`

---

### Änderung in `lib/ai/bots/` betrifft:

1. ✅ Cron-Jobs (/api/cron/\*)
2. ✅ Knowledge-Base (lib/knowledge-base/)
3. ✅ Chat-Endpoints (/api/chat/\*)
4. ✅ Prompt-Optimierung
5. ⚠️ System-Bot Fixes
6. ⚠️ Quality-Checks

**Folge:** Teste mit `node scripts/cicd/test-bots.mjs`

---

## 📊 Modul-Matrix

| Modul                 | Abhängig von                      | Nutzer von                 | Kritikalität |
| --------------------- | --------------------------------- | -------------------------- | ------------ |
| middleware.ts         | supabase/ssr                      | ALL                        | 🔴 KRITISCH  |
| lib/tariff/           | APP_CONFIG                        | middleware, dashboard      | 🔴 KRITISCH  |
| lib/email/            | resend, supabase                  | auth, cron                 | 🟡 HOCH      |
| lib/ai/bots/          | huggingface (opt), knowledge-base | cron                       | 🟡 HOCH      |
| lib/stripe/           | stripe npm                        | dashboard, billing-webhook | 🟡 HOCH      |
| components/dashboard/ | @radix-ui, tailwind               | app/dashboard              | 🟢 MITTEL    |

---

## 🔒 Security-Abhängigkeiten

```
Secrets (müssen in .env.local sein):
  ├── NEXT_PUBLIC_SUPABASE_URL ✅
  ├── NEXT_PUBLIC_SUPABASE_ANON_KEY ✅
  ├── SUPABASE_SERVICE_ROLE_KEY ✅
  ├── STRIPE_SECRET_KEY ✅
  ├── STRIPE_WEBHOOK_SECRET ✅
  ├── NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ✅
  ├── RESEND_API_KEY ⚠️ (Optional)
  ├── HUGGINGFACE_API_KEY ⚠️ (Optional)
  └── CRON_SECRET (für Vercel Cron)

RLS-Policies (Supabase):
  - Alle Queries müssen company_id filtern
  - Sessions via Cookies (SSR Pattern)
  - Master-Account: nexify.login@gmail.com (Bypass)
```

---

## 📝 Todo-Integration

### Abhängigkeits-Docs für ToDos:

```
Beispiel ToDo:
ID: 4 - "Implementiere Tarif-Zugriffskontrolle vollständig"

Direkte Abhängigkeiten:
  ├─ lib/tariff/tariff-config.ts (zu prüfen)
  ├─ middleware.ts (nutzt Tarif-Checks)
  └─ components/pricing/* (zeigt Limits)

Indirekte Abhängigkeiten:
  ├─ app/dashboard/* (zeigt verfügbare Features)
  ├─ app/auftraege/* (prüft Booking-Limits)
  └─ Stripe (Subscription-Status)

Test-Cases:
  1. Starter-Tier: 3 Fahrer → Limit prüfen
  2. Business-Tier: Unbegrenzt → Kein Limit
  3. Master-Account: Bypass → Funktioniert immer
```

---

## 🔄 Change-Propagation-Regeln

**Regel 1:** Wenn Tarif-Config ändert → Auch Middleware + Dashboard updaten

**Regel 2:** Wenn DB-Schema ändert → RLS-Policies + Queries + Types updaten

**Regel 3:** Wenn API-Endpoint ändert → Client-SDK + E2E-Tests updaten

**Regel 4:** Wenn Secrets-Key ändert → .env.example + Docs + CI updaten

---

## ✅ Validierungs-Checkliste

- [ ] Middleware: Alle Protected Routes definiert
- [ ] Tariff: Alle Limits in tariff-config.ts
- [ ] Supabase: Alle RLS-Policies gesetzt
- [ ] Stripe: Webhook konfiguriert
- [ ] E-Mail: Edge Function deployed
- [ ] Bots: Wissen geladen, Prompts optimiert
- [ ] Dashboard: Responsive auf Mobilgeräten
- [ ] Security: Keine hardcodierten Secrets

---

_Zuletzt aktualisiert: 08.12.2025 - Automatisch generiert_
