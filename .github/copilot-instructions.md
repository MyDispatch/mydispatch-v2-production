# MyDispatch - Copilot Instructions for AI Agents

**Zielgruppe:** AI Coding Agents (GitHub Copilot, Claude, etc.) | **Version:** 2.1.0 | **Stand:** 08.12.2025

## 🎯 Projekt-Übersicht

**MyDispatch** ist eine deutschsprachige SaaS-Plattform für Personenbeförderungsunternehmen (Taxi, Mietwagen, Chauffeur).

- **Produktions-Domain:** my-dispatch.de
- **Tech Stack:** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4, Supabase, Stripe, shadcn/ui
- **Multi-Tenant SaaS:** Strikte `company_id`-Isolation auf **ALLE Ebenen** (App + Datenbank RLS)
- **Supabase Projekt:** `ykfufejycdgwonrlbhzn` (Frankfurt/eu-central-1)
- **Master Account:** `nexify.login@gmail.com` → Superuser-Bypass (siehe unten)

---

## 🏗️ Kritische Architektur-Muster

### 1. Multi-Tenant Isolation (Defense-in-Depth!)

**3-Layer Security:**

```
Layer 1: middleware.ts        → Subscription check (active/trial) + Master-Account bypass
Layer 2: API Routes           → Auth + company_id validation (user-input CANNOT override!)
Layer 3: RLS Policies (DB)    → Final row-level filtering (= defense-in-depth)
```

**Fehler-Szenario (WENN company_id von User-Input kommt):**

```typescript
// ❌ FALSCH - Datenleck!
POST /api/bookings
{ customer_name: "Hacker", company_id: "OTHER_COMPANY_ID" }

const booking = await supabase.from('bookings')
  .insert({ ...request.body })  // company_id kommt vom User!
```

**Richtig-Szenario:**

```typescript
// ✅ KORREKT - company_id wird AUS PROFIL entnommen
const { data: profile } = await supabase
  .from('profiles')
  .select('company_id')
  .eq('id', user.id)
  .single()

const booking = await supabase.from('bookings').insert({
  customer_name: request.body.customer_name,
  company_id: profile.company_id, // ← FORCED!
})
```

### 2. Master Account Superuser-Bypass (middleware.ts)

```typescript
// Master-Account kann ALLE Subscriptions ignorieren
if (user.email?.toLowerCase() === 'nexify.login@gmail.com') {
  // Kein subscription_status check!
  return NextResponse.next()
}
```

**Implikation für Agents:**

- Wenn Master-Account testet → kann auf `/dashboard` ohne aktive Subscription zugreifen
- Für normal users → `middleware.ts` blockiert auf `/subscription-required` wenn `subscription_status ≠ 'active' | 'trial'`

### 3. Supabase-Client Pattern (Server vs. Client)

**SERVER COMPONENTS / ROUTES (→ `lib/supabase/server.ts`):**

```typescript
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic' // ⚠️ MUSS sein!

export default async function Page() {
  const supabase = await createClient() // ← await!
  const {
    data: { user },
  } = await supabase.auth.getUser()
}
```

**CLIENT COMPONENTS (→ `lib/supabase/client.ts`):**

```typescript
'use client'
import { createClient } from '@/lib/supabase/client'

const supabase = createClient() // ← NO await! (Browser)
const { data } = await supabase.from('bookings').select('*')
```

**Why `export const dynamic = 'force-dynamic'` ESSENTIAL?**

- Next.js 16 caches Server Component output by default
- Wenn User A logged in mit Cache, User B sieht User A's data!
- `force-dynamic` = always fresh render

### 4. Real-Time Data (Supabase RealtimeClient)

```typescript
'use client'
const supabase = createClient()

useEffect(() => {
  // Subscribe zu ALLEN Changes in bookings (mit RLS-Filter)
  const subscription = supabase
    .channel('bookings-channel')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, (payload) =>
      setBookings((prev) => [...prev, payload.new])
    )
    .subscribe()

  // ACHTUNG: RLS Policy MUSS einen filtern für company_id!
  // Sonst sieht man bookings von ALLEN companies
}, [])
```

---

## 🔄 Workflow-Patterns (Developer Perspective)

### Booking Lifecycle Flow

```
pending → confirmed → assigned → in_progress → completed

middleware.ts: Checks subscription_status='active'
API Route: Verifies user.company_id matches booking.company_id
RLS Policy: Ensures no cross-company visibility
Stripe: Charges after completion (webhook)
```

### File Placement Decisions

- **Page Components** → `app/[route]/page.tsx` (Server, `export const dynamic = 'force-dynamic'`)
- **Interactive Features** → `components/[feature]/ComponentName.tsx` (Client, `'use client'`)
- **Data Fetching** → `app/api/[resource]/route.ts` (Server, auth + subscription checks)
- **Business Logic** → `lib/[domain]/service.ts` (pure functions, use in both server & client)

---

## 📦 Developer Workflows

### Development Starten

```bash
pnpm dev          # Next.js mit Turbopack (localhost:3000)
pnpm lint         # ESLint + TypeScript check
pnpm type-check   # TypeScript compilation
pnpm test:e2e     # Playwright E2E (e2e/*.spec.ts)
```

### Debugging Multi-Tenant Issues

```bash
# 1. Check if company_id is being filtered
grep -r "eq('company_id'" app/api/

# 2. Verify RLS policies in Supabase Dashboard
# Settings → Authentication → Policies

# 3. Test with Master Account (nexify.login@gmail.com)
# Should bypass subscription checks

# 4. View logs
supabase functions logs ai-chat
```

### Database Migrations

```bash
supabase migrations new add_new_column_to_bookings
# Edit supabase/migrations/...
supabase db push    # Apply locally
# Test changes
git add . && git commit -m "feat(db): new column"
```

### Deployment Pipeline

```
git push → GitHub Actions (lint, type-check, tests)
          ↓
        Vercel (auto-deploys to preview URL)
          ↓
        Main branch → Production at my-dispatch.de
```

---

## 🚨 Häufigste Fehler (AI-Agent Fallstricke)

| Fehler                                         | Auswirkung                    | Lösung                                            |
| ---------------------------------------------- | ----------------------------- | ------------------------------------------------- |
| `company_id` nicht gefiltert                   | **DATENLECK** 🔴              | Alle queries `.eq('company_id', companyId)`       |
| `server.ts` in `'use client'`                  | Build-Error                   | Use `lib/supabase/client.ts` stattdessen          |
| `client.ts` mit `await`                        | Runtime-Error                 | Remove `await` in browser code                    |
| Keine `export const dynamic = 'force-dynamic'` | Auth-Cache-Fehler             | Add zu ALL auth-required pages                    |
| Subscription-Check vergessen                   | Inaktive Kunden können access | Middleware checkt `/subscription-required` routes |
| Deutsche UI-Texte vergessen                    | Benutzer-Verwirrung           | Use `"Ausstehend"` not `"Pending"`                |

---

## 🗄️ Datenbank-Kernkonzepte

### Multi-Tenant Mapping

```sql
-- user → companies (M:N relationship)
user_companies(user_id, company_id)

-- Profile denormalizes company_id for quick lookup
profiles(id, company_id, role)  -- ← denormalized for performance
```

### RLS Policy Template (MUSS auf allen Tabellen sein!)

```sql
-- Beispiel: bookings table
CREATE POLICY "select_own_company" ON bookings
  FOR SELECT USING (
    company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "insert_own_company" ON bookings
  FOR INSERT WITH CHECK (
    company_id = (SELECT company_id FROM profiles WHERE id = auth.uid())
  );
```

### Subscription-Tiers (Impact auf Features)

| Tier       | Vehicles | Drivers | Customers | Bookings/Mo | Features         |
| ---------- | -------- | ------- | --------- | ----------- | ---------------- |
| starter    | 3        | 3       | 50        | 100         | Basic booking    |
| business   | ∞        | ∞       | ∞         | ∞           | Full features    |
| enterprise | ∞        | ∞       | ∞         | ∞           | Custom + support |

---

## 📚 Integration-Punkte

### Stripe Integration

- **Webhook:** `POST /api/billing/webhook` (validates `event.id` signature!)
- **Trigger:** Customer upgrades → `subscription.updated` → Updates `companies.subscription_status`
- **Portal:** Stripe Billing Portal ID = `bpc_1RxQ0jLX5M8TT990YlRPctFy`

### Email / Templates

- **Edge Function:** `supabase/functions/team/invite/` (sends invite email)
- **Resend Integration:** Check `lib/email/send.ts`
- **Templates:** Stored in `supabase/templates/` (Handlebars format)

### External APIs

- **Google Maps:** `GET /api/maps/*` for route optimization
- **AI Chat:** `POST /api/ai/chat` (calls `supabase/functions/ai-chat/`)
- **Rate Limiting:** Not yet implemented (Priority 3 in audit)

---

## 🎨 UI/Component Conventions

- **Primary Color:** `#343f60` (see `config/design-tokens.ts`)
- **Components:** All from `shadcn/ui` in `components/ui/`
- **Forms:** Use `react-hook-form` + `zod` for validation
- **Status Labels:** German only (`"Ausstehend"`, `"Bestätigt"`, `"Zugewiesen"`)
- **Layout:** Wrapped in `<MainLayout>` for consistency
- **Styling:** Tailwind CSS 4 (utility-first, no custom CSS)

---

## 🔐 Security Checklist (Before Commit)

- [ ] All queries filtered by `company_id` (api routes, components)
- [ ] RLS policies exist for new tables
- [ ] `export const dynamic = 'force-dynamic'` on auth pages
- [ ] Stripe webhook signature validated
- [ ] No hardcoded secrets (use `.env.local`)
- [ ] Error messages don't leak sensitive data
- [ ] Master account bypass is intentional only

---

## 📖 Documentation Map

| File                                   | Purpose                 | When to Read               |
| -------------------------------------- | ----------------------- | -------------------------- |
| `docs/INDEX.md`                        | Quick navigation        | First time                 |
| `docs/API_EDGE_FUNCTIONS.md`           | All API routes          | Adding API endpoints       |
| `docs/COMPONENT_PATTERNS.md`           | Server/Client patterns  | Building UI                |
| `docs/DATABASE_SCHEMA.md`              | 13 tables + RLS         | Database questions         |
| `docs/ADVANCED_DEPENDENCY_DIAGRAMS.md` | Deep dependency flows   | Understanding architecture |
| `CODE_AUDIT_REPORT.md`                 | Security audit (95/100) | Security review            |
| `MULTI_TENANT_SECURITY_TESTS.md`       | 6 test scenarios        | Testing multi-tenant       |
