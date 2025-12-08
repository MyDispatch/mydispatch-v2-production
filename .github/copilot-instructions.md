# MyDispatch - Copilot Instructions

## Projekt-Übersicht

**MyDispatch** ist eine deutschsprachige SaaS-Plattform für Personenbeförderungsunternehmen (Taxi, Mietwagen, Chauffeur).

- **Produktions-Domain:** my-dispatch.de
- **Tech Stack:** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4, Supabase, Stripe, shadcn/ui
- **Multi-Tenant:** Jeder User hat `company_id` - **ALLE Queries MÜSSEN filtern nach `company_id`**
- **Supabase Projekt:** `ykfufejycdgwonrlbhzn` (Frankfurt/eu-central-1)

---

## Kritische Architektur-Muster

### Multi-Tenant-Isolation (ESSENTIAL!)

```typescript
// ❌ FALSCH: Datenleck - zeigt Daten aller Firmen
const { data } = await supabase.from('bookings').select('*')

// ✅ RICHTIG: Mit company_id filtern
const { data } = await supabase.from('bookings').select('*').eq('company_id', companyId) // IMMER hinzufügen!
```

### Supabase-Client Pattern (Server vs. Client)

```typescript
// Server Components/Actions → lib/supabase/server.ts
import { createClient } from '@/lib/supabase/server'
const supabase = await createClient()

// Client Components → lib/supabase/client.ts
import { createClient } from '@/lib/supabase/client'
const supabase = createClient()

// ❌ FALSCH: server.ts in Client-Komponenten verursacht Build-Fehler
```

### Page-Rendering (Force Dynamic für Auth)

```typescript
// ALL authenticated pages: app/dashboard/page.tsx
export const dynamic = 'force-dynamic' // Verhindert falsch gecachte Auth-States

export default async function Page() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')
}
```

---

## Portal-Architektur

| Route            | User-Typ   | Beschreibung                        |
| ---------------- | ---------- | ----------------------------------- |
| `/dashboard`     | Dispatcher | Aufträge, Fahrer, Statistiken       |
| `/fahrer-portal` | Fahrer     | Verfügbarkeit, zugewiesene Aufträge |
| `/kunden-portal` | Kunde      | Buchungen, Rechnungen               |
| `/c/[company]`   | Öffentlich | White-Label Landingpage pro Mandant |

---

## Developer Workflows

### Development Starten

```bash
pnpm dev          # Next.js mit Turbopack
pnpm lint         # ESLint + TypeScript
pnpm test:e2e     # Playwright E2E (e2e/*.spec.ts)
pnpm quality:check # Code-Qualitätsprüfung
```

### Supabase & Deployment

```bash
supabase functions deploy send-email  # Edge Function deployen
supabase db push                       # Migrations anwenden
pnpm build && pnpm start               # Production Build auf Vercel
```

---

## Subscription-System

- **Tiers:** `starter` (3 Fahrzeuge/Fahrer, 50 Kunden, 100 Buchungen/Monat), `business` (unbegrenzt), `enterprise`
- **Master Account:** `nexify.login@gmail.com` → immer vollen Zugriff (nicht an Subscription gebunden)
- **Prüfung:** `middleware.ts` blockiert `/dashboard`, `/auftraege`, `/finanzen` etc. für inaktive Subscriptions
- **Stripe Billing Portal:** `bpc_1RxQ0jLX5M8TT990YlRPctFy`

---

## Datenbank-Schlüsseltabellen

| Tabelle     | Kritisch | Besonderheit                                                                                  |
| ----------- | -------- | --------------------------------------------------------------------------------------------- |
| `profiles`  | JA       | `company_id` + `role` (dispatcher/driver/customer)                                            |
| `companies` | JA       | `subscription_status`, `subscription_plan`                                                    |
| `bookings`  | JA       | Status-Flow: pending→confirmed→assigned→in_progress→completed; **IMMER `company_id` filtern** |
| `drivers`   | JA       | `status` (available/busy/offline), `company_id`                                               |
| `customers` | -        | `company_id`                                                                                  |
| `invoices`  | -        | `status` (pending/paid/overdue), `company_id`                                                 |
| `vehicles`  | -        | `company_id`                                                                                  |

---

## Häufige Fallstricke

1. **Company-ID vergessen:** Query hat Sicherheitsleck → zeigt Daten anderer Mandanten
2. **Falscher Supabase-Client:** `server.ts` in Browser → Runtime Error. `client.ts` in Server → Build Error
3. **Auth Caching:** Ohne `export const dynamic = 'force-dynamic'` zeigt alte Login-States
4. **Sprache:** Deutsche UI-Texte erwünscht (z.B. `Ausstehend` statt `Pending`)
5. **Fehlerhafte Imports:** `@/` Alias immer verwenden, nie relative Pfade

---

## API Routes & Edge Functions

### REST API Routes (`app/api/**`)

**Kritische Routes:**

- `POST /api/billing/webhook` - Stripe Event Handler (Subscription aktivieren/kündigen)
- `GET|POST /api/settings` - Company-Einstellungen (mit Validierung)
- `GET|POST|PUT|DELETE /api/shifts` - Fahrer-Schichten
- `GET|POST /api/quotes` - Angebote (mit Pricing)
- `GET /api/maps/*` - Google Maps Integration
- `POST /api/team/invite` - Team-Mitglied einladen

**Alle Routes müssen:**

- ✅ User authentifizieren (`supabase.auth.getUser()`)
- ✅ `company_id` aus Profile abrufen
- ✅ Nach `company_id` filtern (Multi-Tenant!)
- ✅ Subscription-Limits prüfen (mit `lib/tariff/access-control`)
- ✅ Fehler mit aussagekräftigen Messages zurückgeben

### Supabase Edge Functions (`supabase/functions/**`)

- `ai-chat/` - KI-Antworten pro Portal (customer|driver|admin|partner)
- `auth/create-driver/` - Fahrer erstellen mit Temp-Passwort
- `team/invite/` - Einladungs-E-Mail versenden
- Alle verwenden Deno + `@supabase/supabase-js`

---

## React Component Patterns

### Server vs. Client Components

**✅ Server Components** (async, default in App Router)

```typescript
export const dynamic = 'force-dynamic' // IMMER für Auth-Seiten!
export default async function Page() {
  const supabase = await createClient() // server.ts!
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const { data: bookings } = await supabase
    .from('bookings')
    .select('*')
    .eq('company_id', user.company_id)
  return <BookingsClient initialData={bookings} />
}
```

**🖱️ Client Components** (`'use client'`)

```typescript
'use client'
const supabase = createClient() // client.ts!
const { data, error } = await supabase.from('bookings').insert({ ...data, company_id }) // Muss komponente mitgeben!
```

**Regel:** Server fetcht Daten + prüft Auth. Client macht nur UI-Updates.

### Styling & Design System

- Farben aus `config/design-tokens.ts`: Primary #343f60
- **Footer IMMER:** `bg-primary text-white`
- shadcn/ui Komponenten in `components/ui/`
- Tailwind CSS 4 für Styling
- Deutsche UI-Texte (Status: "Ausstehend" nicht "Pending")

---

## Datenbank-Schema (Kritisch!)

### Kern-Tabellen

- `companies` - Unternehmen (mit `subscription_status`, `subscription_plan`)
- `profiles` - User (mit `role`: dispatcher|driver|customer)
- `user_companies` - Multi-Tenant Mapping
- `bookings` - Aufträge (Status-Flow: pending→confirmed→assigned→in_progress→completed)
- `drivers`, `customers`, `vehicles` - Transport-Daten
- `invoices`, `cash_book_entries` - Finanzen

### RLS Policies (ESSENTIAL!)

**ALLE Tabellen müssen:**

- ✅ RLS aktiviert haben (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`)
- ✅ SELECT Policy mit `company_id` Filter
- ✅ INSERT Policy mit auto-set `company_id = current_user.company_id`
- ✅ UPDATE/DELETE Policies mit Owner + Role-Check

**Beispiel:**

```sql
CREATE POLICY "Users see own company data" ON bookings
  FOR SELECT USING (
    company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid())
  );
```

---

## Build & Deployment

### Development

```bash
pnpm dev              # Turbopack mit Hot-Reload
pnpm lint             # ESLint
pnpm type-check       # TypeScript
pnpm test:e2e         # Playwright Tests
pnpm quality:check    # Code-Qualität
```

### Production

```bash
pnpm build            # Next.js Optimierung
pnpm start            # Local Server
# Oder: Vercel Auto-Deploy von `main` Branch
```

### Supabase

```bash
supabase db push      # Migrations lokal anwenden
supabase functions deploy ai-chat  # Edge Function deployen
```

---

## Wichtige Dateien & Abhängigkeiten

| Datei                                 | Zweck                     | Kritisch |
| ------------------------------------- | ------------------------- | -------- |
| `middleware.ts`                       | Auth + Subscription Check | ⭐⭐⭐   |
| `lib/supabase/server.ts`, `client.ts` | Supabase-Clients          | ⭐⭐⭐   |
| `lib/tariff/access-control.ts`        | Subscription-Limits       | ⭐⭐     |
| `lib/stripe-config.ts`                | Stripe Konfiguration      | ⭐⭐     |
| `app/api/**`                          | REST API Routes           | ⭐⭐⭐   |
| `components/layout/MainLayout.tsx`    | Page-Layout               | ⭐       |
| `types/supabase.ts`                   | TypeScript Types          | ⭐       |

---

## Dokumentation (in `docs/`)

- `API_EDGE_FUNCTIONS.md` - Alle REST Routes + Edge Functions
- `COMPONENT_PATTERNS.md` - React Server/Client Patterns
- `DATABASE_SCHEMA.md` - Tabellen, RLS Policies, Indizes
- `BUILD_TEST_DEPLOY.md` - CI/CD, Testing, Workflows
- `DEPENDENCY_MAPPING.md` - Abhängigkeits-Graph
- `AI_AGENT_MANDATORY_CONTEXT.md` - Erweiterte Konfiguration
