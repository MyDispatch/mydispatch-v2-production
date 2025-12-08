# 🔗 ABHÄNGIGKEITSMAPPING SYSTEM

**Version:** 1.0.0 | **Datum:** 08.12.2025 | **Status:** ✅ AKTIV

---

## 📋 Einführung

Dieses System ermöglicht es, **alle direkten und indirekten Abhängigkeiten** eines Features/Components/API-Route zu verstehen.

**Ziel:** Vollständiges Verständnis der Auswirkungen von Änderungen auf die gesamte Codebase.

---

## 🎯 Core Dependencies Map

### Layer 1: Foundations (Non-negotiable)

```
├── Supabase Configuration
│   ├── lib/supabase/server.ts (Server-Side Auth & Data)
│   ├── lib/supabase/client.ts (Client-Side Data)
│   └── middleware.ts (Session Management & Auth)
│
├── Authentication
│   ├── Auth Flow: /auth/login → /auth/callback
│   ├── Session Cookie: sb-ykfufejycdgwonrlbhzn-auth-token
│   └── User Model: profiles table with company_id
│
├── Multi-Tenant Isolation
│   ├── company_id filtering (ESSENTIAL!)
│   ├── RLS Policies on all tables
│   └── user_companies mapping
│
└── Database Schema
    ├── companies (subscription_status, subscription_plan)
    ├── profiles (role: dispatcher|driver|customer)
    ├── bookings (Status: pending→confirmed→assigned→completed)
    ├── drivers (status: available|busy|offline)
    ├── customers, vehicles, invoices
    └── All with RLS policies enabled
```

### Layer 2: Core Features

```
├── Dashboard (/dashboard)
│   ├── Components: dashboard/components/**
│   ├── Data: lib/supabase/server.ts
│   ├── Auth: middleware.ts + export const dynamic = 'force-dynamic'
│   └── Styling: components/layout/MainLayout.tsx
│
├── Bookings (/auftraege)
│   ├── API: app/api/bookings/** (GET|POST|PUT|DELETE)
│   ├── Components: components/bookings/**
│   ├── Subscription Check: lib/tariff/access-control.ts
│   ├── Database: bookings table
│   ├── Webhooks: None (internal only)
│   └── E2E Tests: e2e/bookings.spec.ts
│
├── Drivers (/fahrer-portal)
│   ├── Portal: app/fahrer-portal/**
│   ├── Components: components/drivers/**
│   ├── API: app/api/drivers/** (shifts, availability)
│   ├── Database: drivers table
│   └── E2E Tests: e2e/** (driver login flow)
│
├── Customers (/kunden-portal)
│   ├── Portal: app/kunden-portal/**
│   ├── Components: components/customers/**
│   ├── API: app/api/customers/**
│   ├── Database: customers table
│   └── White-Label: app/c/[company]/
│
├── Fleet Management (/fleet)
│   ├── Components: components/fleet/**
│   ├── API: app/api/fleet/** (vehicles, drivers)
│   ├── Database: vehicles, drivers tables
│   └── Subscription Check: Starter limit = 3 vehicles
│
└── Finance (/finanzen)
    ├── Invoices: app/rechnungen/**
    ├── Quotes: app/quotes/**
    ├── Cash Book: app/cash-book/**
    ├── API: app/api/invoices/**, app/api/quotes/**
    ├── PDF Generation: lib/pdf/invoice-generator.ts
    └── Database: invoices, quote_items tables
```

### Layer 3: Infrastructure

```
├── API Routes (app/api/**)
│   ├── Auth Routes
│   │   ├── POST /api/auth/callback (OAuth)
│   │   ├── GET /api/auth/session
│   │   └── Dependency: lib/supabase/server.ts
│   │
│   ├── Billing Routes
│   │   ├── POST /api/billing/webhook (Stripe)
│   │   ├── POST /api/billing-portal
│   │   └── Dependency: Stripe SDK, lib/stripe-config.ts
│   │
│   ├── Data Routes (with company_id filter!)
│   │   ├── GET|POST /api/bookings
│   │   ├── GET|POST /api/drivers/shifts
│   │   ├── GET|POST /api/quotes
│   │   └── Dependency: lib/tariff/access-control.ts
│   │
│   ├── Settings Routes
│   │   ├── GET /api/settings
│   │   ├── POST /api/settings (with validation)
│   │   └── Dependency: lib/supabase/server.ts
│   │
│   ├── Webhooks
│   │   ├── POST /api/webhooks/stripe
│   │   ├── Signature Validation (crypto)
│   │   └── Updates companies table
│   │
│   └── Health Check
│       ├── GET /api/health
│       ├── GET /api/health/supabase
│       └── For monitoring
│
├── Edge Functions (supabase/functions/**)
│   ├── AI Chat (/ai-chat)
│   │   ├── Portal-specific prompts
│   │   ├── Dependency: OpenAI API
│   │   └── Logging: chat_messages table
│   │
│   ├── Email (/send-email)
│   │   ├── Resend Integration
│   │   ├── Templates: lib/email/templates/
│   │   └── Service: lib/email/email-service.ts
│   │
│   ├── Auth (/auth/create-driver)
│   │   ├── Dependency: auth.admin.createUser()
│   │   └── Creates profiles entry
│   │
│   └── Team (/team/invite)
│       ├── Sends invitation emails
│       └── Creates team_invitations
│
├── Stripe Integration
│   ├── lib/stripe-config.ts (Configuration)
│   ├── lib/tariff/stripe-sync.ts (Subscription Sync)
│   ├── app/api/billing/webhook (Event Handler)
│   └── Billing Portal: bpc_1RxQ0jLX5M8TT990YlRPctFy
│
└── Email System
    ├── Provider: Resend (via Edge Function)
    ├── Service: lib/email/email-service.ts
    ├── Templates: lib/email/templates/*.ts
    └── Used by: Auth, Team, Invoices
```

---

## 🔄 Feature Implementation Dependency Chain

### Example: "Add Booking Status Filter"

```
┌─────────────────────────────────────────────┐
│ Feature: Booking Status Filter              │
└────────────────────────────────────────────┬┘
                                              │
                    ┌─────────────────────────┼─────────────────────────┐
                    │                         │                         │
           ┌────────▼────────┐      ┌─────────▼──────┐      ┌──────────▼────────┐
           │ Database Layer  │      │ API Layer      │      │ UI Layer          │
           └────────┬────────┘      └────────┬───────┘      └──────────┬────────┘
                    │                        │                         │
         ┌──────────┴────────┐    ┌──────────┴──────┐    ┌────────────┴──────────┐
         │                   │    │                 │    │                       │
    ┌────▼────┐  ┌─────────┐│    │ ┌─────────────┐ │    │ ┌──────────────────┐ │
    │ bookings│  │RLS Policy│   │ │GET /api/    │ │    │ │BookingsList.tsx  │ │
    │ table   │  │(CRITICAL)│   │ │  bookings?  │ │    │ │ - Filter UI      │ │
    │ +status │  │ COMPANY- │   │ │  status=... │ │    │ │ - useFetch hook  │ │
    │ filter  │  │ ID       │   │ │             │ │    │ │ - Dependency:    │ │
    │         │  │          │   │ │ ┌─────────┐ │ │    │ │   /api/bookings  │ │
    └─────────┘  └──────────┘   │ │ │company_ │ │ │    │ │                  │ │
                                │ │ │ id      │ │ │    │ │ ┌──────────────┐ │ │
        Migration:             │ │ │ filter  │ │ │    │ │ │StatusFilter  │ │ │
        ┌──────────────────┐   │ │ │ (REQUIRED)│ │ │    │ │ │ Component    │ │ │
        │CREATE INDEX ON   │   │ │ │         │ │ │    │ │ │ (new)        │ │ │
        │bookings(company_ │   │ │ └─────────┘ │ │    │ │ └──────────────┘ │ │
        │id, status)       │   │ │             │ │    │ │                  │ │
        └──────────────────┘   │ └─────────────┘ │    │ │ Dependencies:    │ │
                               │                 │    │ │ - types/database │ │
                               └─────────────────┘    │ │ - lib/supabase/  │ │
                                                     │ │   client.ts      │ │
                                                     │ └──────────────────┘ │
                                                     │                       │
                                                     └───────────────────────┘

Testing Chain:
│ Unit Tests: StatusFilter component
├─ snapshots
├─ event handlers
└─ props validation

Integration Tests: BookingsList + API
├─ E2E: e2e/bookings.spec.ts
├─ Login → Dashboard → Bookings → Filter
└─ Verify company_id isolation

Type Safety:
├─ types/database.ts (BookingStatus)
├─ API response types
└─ Component props types

Subscription Check:
├─ checkSubscriptionLimit('bookings', currentCount)
├─ Starter: 100/month
└─ Business: unlimited
```

---

## 📊 Abhängigkeitsmatrix

### Tabelle: Welche Komponenten beeinflussen welche?

| Komponente                     | Betrifft                | Kritikalität | Abhängigkeiten      |
| ------------------------------ | ----------------------- | ------------ | ------------------- |
| `middleware.ts`                | Alle Auth-Routes        | ⭐⭐⭐       | Session, company_id |
| `lib/supabase/server.ts`       | Alle Server-Components  | ⭐⭐⭐       | Auth, Database      |
| `lib/supabase/client.ts`       | Alle Client-Components  | ⭐⭐         | Browser Auth        |
| `lib/tariff/access-control.ts` | Alle Feature-Limits     | ⭐⭐         | companies table     |
| `types/database.ts`            | Alle TypeScript Queries | ⭐⭐         | Database Schema     |
| RLS Policies                   | Alle Daten-Operationen  | ⭐⭐⭐       | Security-kritisch   |
| Stripe Webhook                 | Subscription-Status     | ⭐⭐⭐       | companies update    |

---

## 🛠️ Dependency Tracking in Code

### Beispiel-Pattern für neue Features:

```typescript
/**
 * DEPENDENCIES:
 * - lib/supabase/server.ts (get company_id)
 * - lib/tariff/access-control.ts (check booking limit)
 * - types/database.ts (Booking type)
 * - middleware.ts (auth check)
 * - e2e/bookings.spec.ts (update tests)
 * - docs/DEPENDENCY_MAPPING.md (update this!)
 */

export async function createBooking(payload: BookingInput) {
  // Implementation
}
```

### Comment-Standard für Abhängigkeiten:

```typescript
// ✅ Server Component mit Data-Fetch
'use server'

import { createClient } from '@/lib/supabase/server' // Dep: Supabase Server Client
import { checkSubscriptionLimit } from '@/lib/tariff/access-control' // Dep: Tariff Control

/**
 * DEPENDENCIES (für Änderungen beachten):
 * 1. lib/supabase/server.ts - Server-Auth
 * 2. lib/tariff/access-control.ts - Subscription limits
 * 3. types/database.ts - Booking type
 * 4. middleware.ts - Auth gate
 * 5. docs/DEPENDENCY_MAPPING.md - Update relations
 */

export default async function Page() {
  // ...
}
```

---

## 📈 Dependency Impact Analysis

### Wenn du änderst: **database.ts (Booking Schema)**

**Auswirkungen:**

```
┌─ types/database.ts
├─ app/auftraege/page.tsx (Server Component)
├─ components/bookings/BookingsList.tsx
├─ components/bookings/BookingForm.tsx
├─ app/api/bookings/route.ts (GET/POST)
├─ app/api/bookings/[id]/route.ts (GET/PUT/DELETE)
├─ lib/pdf/invoice-generator.ts (PDF with booking data)
├─ e2e/bookings.spec.ts (Update E2E tests)
├─ docs/DATABASE_SCHEMA.md (Update schema docs)
└─ docs/DEPENDENCY_MAPPING.md (Update relations)
```

**Checkliste vor Commit:**

- [ ] All usages of Booking type updated
- [ ] API routes handle new/changed fields
- [ ] Components handle new/changed props
- [ ] E2E tests updated
- [ ] RLS policies still correct
- [ ] Documentation updated

### Wenn du änderst: **middleware.ts (Auth Logic)**

**Auswirkungen:**

```
┌─ middleware.ts
├─ All /dashboard/* routes
├─ All /auftraege/* routes
├─ All /kunden-portal/* routes
├─ Session cookie handling
├─ Auth error redirects
├─ lib/supabase/server.ts (integration)
└─ docs/CI_CD_WORKFLOWS.md (update if breaking)
```

**Kritisch!** Teste lokale Auth nach Änderungen!

### Wenn du änderst: **lib/tariff/access-control.ts (Subscription Limits)**

**Auswirkungen:**

```
┌─ lib/tariff/access-control.ts
├─ middleware.ts (subscription gate)
├─ All API routes (checkSubscriptionLimit calls)
├─ Dashboard (display limits)
├─ Subscription tiers definition
├─ stripe webhook (plan change)
└─ lib/stripe-config.ts (integration)
```

---

## 🔍 Verwendete Tools zum Finden von Abhängigkeiten

### 1. grep_search - Nach Imports suchen

```bash
grep_search --query="import.*BookingForm" --isRegexp=true
```

### 2. list_code_usages - Alle Usages finden

```bash
list_code_usages --symbolName="createBooking"
```

### 3. semantic_search - Konzeptuelle Verbindungen

```bash
semantic_search "booking status filter functionality"
```

### 4. file_search - Pattern-basierte Suche

```bash
file_search --query="app/api/bookings/**"
```

---

## 📝 Dokumentations-Update Workflow

**Nach jeder Feature mit Abhängigkeits-Änderung:**

1. Identifiziere **direkte Abhängigkeiten**

   ```bash
   list_code_usages --symbolName="newFunction"
   ```

2. Identifiziere **indirekte Abhängigkeiten**

   ```bash
   grep_search --query="import.*newModule" --isRegexp=true
   ```

3. Update **docs/DEPENDENCY_MAPPING.md**

   - Neue Relation hinzufügen
   - Impact-Chain dokumentieren
   - Tests aktualisieren

4. Update **API_EDGE_FUNCTIONS.md** (falls API-Route)

5. Update **COMPONENT_PATTERNS.md** (falls Component)

6. Update **DATABASE_SCHEMA.md** (falls Schema-Change)

---

## 🎯 Best Practices

### ✅ DO:

- Document dependencies in code comments
- Use consistent import patterns
- Keep components focused & single-responsibility
- Link related docs in code

### ❌ DON'T:

- Create circular dependencies
- Import from untested modules
- Skip E2E tests after big changes
- Forget about RLS policies

---

_Letzte Aktualisierung: 08.12.2025_
