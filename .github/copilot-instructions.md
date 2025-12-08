# MyDispatch - Copilot Instructions

## Projekt-Übersicht

MyDispatch ist eine **deutschsprachige SaaS-Plattform für Personenbeförderungsunternehmen** (Taxi, Mietwagen, Chauffeur). Produktions-Domain: `my-dispatch.de`

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4, Supabase (Auth + DB), Stripe, shadcn/ui

---

## Architektur-Entscheidungen

### Multi-Tenant System

- **Mandanten-Landingpages:** `/c/[company]/` - White-Label-Seiten pro Firma
- **Portale:** `/dashboard` (Dispatcher), `/fahrer-portal` (Fahrer), `/kunden-portal` (Kunden)
- Jeder User gehört zu einer `company_id` - alle Queries MÜSSEN nach `company_id` filtern

### Supabase-Integration

```typescript
// Client-Komponenten: lib/supabase/client.ts
import { createClient } from '@/lib/supabase/client'

// Server-Komponenten/Actions: lib/supabase/server.ts
import { createClient } from '@/lib/supabase/server'

// Middleware: @supabase/ssr direkt (siehe middleware.ts)
```

**Projekt-ID:** `ykfufejycdgwonrlbhzn` (Frankfurt/eu-central-1)

### Subscription-System

- **Tiers:** `starter` (begrenzt), `business` (unbegrenzt), `enterprise`
- Master-Account `nexify.login@gmail.com` hat immer vollen Zugriff
- `middleware.ts` prüft Subscription für `/dashboard`, `/auftraege`, etc.
- Stripe Billing Portal: `bpc_1RxQ0jLX5M8TT990YlRPctFy`

---

## Wichtige Patterns

### Komponenten-Struktur

```tsx
// Immer "use client" für interaktive Komponenten
'use client'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button' // shadcn/ui Basis
import { MainLayout } from '@/components/layout/MainLayout' // App-Layout
import { toast } from 'sonner' // Notifications

// Deutsche Texte verwenden!
const statusConfig = {
  pending: { label: 'Ausstehend', variant: 'secondary' },
  confirmed: { label: 'Bestätigt', variant: 'default' },
}
```

### Server-Seiten Pattern

```tsx
// app/dashboard/page.tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic' // Wichtig für Auth!

export default async function Page() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')
  // ...
}
```

### Design-System

```typescript
// Farben aus config/design-tokens.ts
CI-Blau (Primary): #343f60   // bg-primary, text-primary
// Footer: bg-primary text-white
// Alle UI-Komponenten: components/ui/ (shadcn/ui)
```

---

## Projekt-Befehle

```bash
pnpm dev          # Development (Turbopack)
pnpm build        # Production Build
pnpm lint         # ESLint
pnpm test:e2e     # Playwright Tests (e2e/*.spec.ts)
pnpm quality:check # Code-Qualitätsprüfung
```

### Supabase Edge Functions

```bash
supabase functions deploy send-email  # Deploy Edge Function
supabase db push                       # Migrations anwenden
```

---

## Datenbank-Tabellen (Supabase)

| Tabelle     | Zweck            | Wichtig                                                  |
| ----------- | ---------------- | -------------------------------------------------------- |
| `profiles`  | Benutzerprofile  | `company_id` verknüpft User mit Firma                    |
| `companies` | Unternehmen      | `subscription_status`, `subscription_plan`               |
| `bookings`  | Aufträge/Fahrten | Status: pending→confirmed→assigned→in_progress→completed |
| `drivers`   | Fahrer           | Status: available/busy/offline                           |
| `customers` | Kunden           |                                                          |
| `vehicles`  | Fahrzeuge        |                                                          |
| `invoices`  | Rechnungen       | Status: pending/paid/overdue                             |

---

## Kritische Dateien

- `middleware.ts` - Auth + Subscription-Prüfung für alle Protected Routes
- `lib/supabase/` - Client/Server/Middleware Supabase-Clients
- `lib/stripe-config.ts` - Stripe Checkout + Billing Portal
- `components/layout/MainLayout.tsx` - Hauptlayout mit Sidebar
- `docs/AI_AGENT_MANDATORY_CONTEXT.md` - Detaillierter Kontext für AI-Agents

---

## Häufige Fallstricke

1. **Supabase-Client:** Server vs. Client unterscheiden! Nie `client.ts` in Server-Komponenten
2. **Company-ID:** Alle DB-Queries müssen `company_id` filtern (Multi-Tenant)
3. **Deutsche Sprache:** UI-Texte auf Deutsch, Datumsformat `dd.MM.yyyy`
4. **Dynamic Rendering:** `export const dynamic = "force-dynamic"` für Auth-Seiten
5. **Import-Pfade:** Immer `@/` Alias verwenden (`@/components/`, `@/lib/`)
