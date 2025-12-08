# MyDispatch - API Routes & Edge Functions

**Version:** 2.0.1 | **Datum:** 08.12.2025 | **Status:** 📝 In Bearbeitung

---

## 📋 Übersicht

Dieses Dokument dokumentiert alle REST API Routes (`app/api/**`) und Supabase Edge Functions (`supabase/functions/**`).

**Wichtige Patterns:**

- ✅ Alle API Routes prüfen `user` und filtern nach `company_id`
- ✅ Edge Functions verwenden Deno (TypeScript) mit `@supabase/supabase-js`
- ✅ Webhook-Endpoints verwenden Signatur-Validierung (Stripe, Vercel)
- ✅ API Routes exportieren async Funktionen: `GET`, `POST`, `PUT`, `DELETE`

---

## 🚀 REST API Routes (`app/api/**`)

### 1. Authentifizierung & Session

#### `POST /api/auth/callback`

- **Zweck:** OAuth-Callback & Email-Bestätigung
- **Provider:** Supabase Auth
- **Abhängigkeit:** `lib/supabase/server.ts`
- **Sicherheit:** Session Cookie setzen

#### `GET /api/auth/session`

- **Zweck:** Aktuelle Session abrufen
- **Response:** `{ user, company_id, role }`
- **Abhängigkeit:** Middleware Auth

---

### 2. Abrechnung & Stripe

#### `POST /api/billing/webhook` ⚡ KRITISCH

- **Zweck:** Stripe Event-Handler
- **Events:**
  - `checkout.session.completed` - Subscription aktivieren
  - `customer.subscription.updated` - Tier-Change
  - `customer.subscription.deleted` - Abmeldung
- **Signatur-Validierung:** ✅ `STRIPE_WEBHOOK_SECRET`
- **Abhängigkeiten:**
  - `companies` Table (update: `stripe_subscription_id`, `subscription_status`, `subscription_tier`)
  - Stripe Library
- **Fehlerbehandlung:** Keine Fehler dürfen Silent-Fail gehen - Log alles!

#### `POST /api/billing-portal`

- **Zweck:** Stripe Billing Portal Session erstellen
- **Auth:** Nur authenticated Users
- **Abhängigkeit:** `STRIPE_RESTRICTED_KEY`
- **Rückleitung:** `stripe.billing.portal.sessions` -> `return_url`

---

### 3. Daten-Management

#### `GET /api/settings`

- **Zweck:** Company-Einstellungen abrufen
- **Response:**
  ```typescript
  {
    company: { id, name, email, phone, logo_url, ... },
    profile: { role, permissions, ... }
  }
  ```
- **Abhängigkeit:** `profiles`, `companies` mit `company_id` Filter
- **RLS:** ✅ Multi-Tenant durch `company_id`

#### `POST /api/settings`

- **Zweck:** Company-Einstellungen aktualisieren
- **Validierung:** Firmenname, E-Mail, IBAN, Slug
- **Abhängigkeiten:**
  - `validateCompanyData()` - Custom Validator
  - `companies` Table mit `company_id` Filter
- **Fehler:** Returns detailed validation errors

---

### 4. Schichten-Management

#### `GET /api/shifts`

- **Zweck:** Fahrer-Schichten abrufen
- **Query-Parameter:**
  - `status` - pending|completed|cancelled
  - `driver_id` - Filter nach Fahrer
  - `date_from` - Start-Datum
  - `date_to` - End-Datum
- **Abhängigkeit:** `driver_shifts`, `drivers` mit `company_id` Filter
- **Limit:** 100 Schichten pro Request

#### `POST /api/shifts`

- **Zweck:** Neue Schicht erstellen
- **Payload:**
  ```typescript
  {
    driver_id: string,
    shift_start: ISO8601,
    shift_end: ISO8601,
    status: 'pending'
  }
  ```
- **Abhängigkeit:** `driver_shifts` Insert mit auto-generated `company_id`

#### `GET /api/shifts/[id]`

- **Zweck:** Einzelne Schicht abrufen
- **Abhängigkeit:** Prüfe `company_id` Ownership

#### `PUT /api/shifts/[id]`

- **Zweck:** Schicht aktualisieren
- **Abhängigkeit:** Owner-Check vor Update

#### `DELETE /api/shifts/[id]`

- **Zweck:** Schicht löschen
- **Abhängigkeit:** Soft-Delete oder Hard-Delete Logik

---

### 5. Angebote (Quotes)

#### `GET /api/quotes`

- **Zweck:** Alle Angebote abrufen
- **Query:** `status`, `customer_id`, `date_from`, `date_to`
- **Abhängigkeit:** `quotes` mit `company_id` Filter

#### `POST /api/quotes`

- **Zweck:** Neues Angebot erstellen
- **Abhängigkeit:** `quotes`, `quote_items` Insert

#### `GET /api/quotes/[id]`

- **Zweck:** Einzelnes Angebot abrufen
- **Abhängigkeit:** Owner-Check (`company_id`)

#### `PUT /api/quotes/[id]`

- **Zweck:** Angebot aktualisieren
- **Abhängigkeit:** Status-Validierung

#### `DELETE /api/quotes/[id]`

- **Zweck:** Angebot löschen

#### `GET /api/quotes/[id]/accept`

- **Zweck:** Angebot annehmen (Checkout-Session)
- **Abhängigkeit:** Stripe `checkout.session.create`

#### `POST /api/quotes/[id]/send`

- **Zweck:** Angebot per E-Mail versenden
- **Abhängigkeit:** `sendEmail()` Edge Function

---

### 6. Maps & Geodaten

#### `GET /api/maps/config`

- **Zweck:** Maps-Konfiguration (API-Keys, Bounds)
- **Response:**
  ```typescript
  {
    googleMapsKey: string,
    defaultBounds: { lat, lng, zoom },
    allowedRegions: string[]
  }
  ```

#### `GET /api/maps/autocomplete`

- **Zweck:** Ort-Autocomplete
- **Query:** `query`, `country` (default: "de")
- **Abhängigkeit:** Google Maps Places API

#### `GET /api/maps/place-details`

- **Zweck:** Ort-Details abrufen
- **Query:** `place_id` (von Autocomplete)
- **Response:** `{ name, address, lat, lng, formattedAddress }`

---

### 7. Webhooks

#### `POST /api/webhooks/stripe`

- **Event-Typ:** `checkout.session.completed`, `customer.subscription.*`
- **Signatur:** `stripe-signature` Header validieren
- **Abhängigkeit:** `STRIPE_WEBHOOK_SECRET`

#### `POST /api/webhooks/vercel`

- **Zweck:** Vercel Deployment Events
- **Events:** `deployment.created`, `deployment.ready`
- **Abhängigkeit:** Revalidate Cache

---

### 8. Health & Debug

#### `GET /api/health`

- **Zweck:** System-Status prüfen
- **Response:**
  ```typescript
  {
    status: 'ok' | 'degraded' | 'error',
    timestamp: ISO8601,
    checks: {
      supabase: boolean,
      stripe: boolean,
      database: boolean
    }
  }
  ```

#### `GET /api/health/supabase`

- **Zweck:** Supabase-Verbindung prüfen
- **Test-Query:** `select now()` auf PostgreSQL

#### `GET /api/debug/env` (nur DEVELOPMENT)

- **Zweck:** Umgebungsvariablen prüfen
- **Sicherheit:** NICHT in Production exposieren!

---

### 9. Team-Management

#### `POST /api/team/invite`

- **Zweck:** Team-Mitglied einladen
- **Payload:**
  ```typescript
  {
    email: string,
    role: 'dispatcher' | 'driver' | 'customer',
    permissions?: string[]
  }
  ```
- **Abhängigkeit:**
  - `team_invitations` Insert
  - E-Mail versenden (Edge Function)
- **RLS:** Nur Company-Owner kann einladen

---

### 10. Weitere Routes

#### `POST /api/contact`

- **Zweck:** Kontaktformular verarbeiten
- **Abhängigkeit:** `contact_requests` Insert, E-Mail

#### `POST /api/email/send` (Legacy)

- **Zweck:** E-Mail direkt versenden
- **Abhängigkeit:** Resend oder Edge Function

#### `POST /api/revalidate`

- **Zweck:** ISR/Revalidation-Trigger
- **Query:** `secret` (Verification Token)
- **Abhängigkeit:** `revalidatePath()`, `revalidateTag()`

#### `GET /api/cron`

- **Zweck:** Cron-Job Trigger (selbstgewöhlt)
- **Aufgaben:**
  - Abgelaufene Sessions löschen
  - Subscription-Status synchronisieren
  - Automatische PDF-Generierung

---

## 🔧 Edge Functions (`supabase/functions/**`)

### 1. AI Chat (`ai-chat/`)

#### `POST /functions/v1/ai-chat`

- **Zweck:** Portal-spezifische KI-Antworten
- **Input:**
  ```typescript
  {
    message: string,
    portal: 'customer' | 'driver' | 'admin' | 'partner',
    userId?: string,
    conversationId?: string
  }
  ```
- **Output:** `{ response: string, portal: string }`
- **System-Prompts:** Portal-spezifische Anweisungen
- **Abhängigkeit:** OpenAI API (wenn verfügbar), sonst Fallback-Response
- **Logging:** Chat in `chat_messages` Table speichern
- **Deno:** `https://deno.land/std@0.168.0/http/server.ts`

---

### 2. Authentifizierung (`auth/`)

#### `create-driver/` (Sub-Function)

- **Zweck:** Neuen Fahrer erstellen (Team-Einladung)
- **Input:** `{ email, company_id, firstName, lastName }`
- **Output:** `{ userId, tempPassword }`
- **Abhängigkeit:**
  - `auth.admin.createUser()` (Service Role)
  - `profiles` Insert
  - E-Mail mit temp. Passwort

---

### 3. Team-Management (`team/`)

#### `team/invite/`

- **Zweck:** Team-Einladung versenden
- **Input:** `{ inviteId, email, inviterName, role }`
- **Abhängigkeit:** `team_invitations` Read, E-Mail versenden

---

### 4. Webhooks (`webhooks/`)

#### `webhooks/stripe/` (wenn separate Edge Function)

- **Zweck:** Stripe-Events verarbeiten
- **Alternative:** Könnte in `app/api/billing/webhook` sein

---

## 🔐 Sicherheits-Patterns

### Company-ID Filtering (ESSENTIAL)

```typescript
// ❌ FALSCH
const { data } = await supabase.from('shifts').select('*')

// ✅ RICHTIG
const { data } = await supabase.from('shifts').select('*').eq('company_id', userCompanyId) // IMMER!
```

### Authentication Check

```typescript
const {
  data: { user },
} = await supabase.auth.getUser()
if (!user) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}
```

### Subscription Check

```typescript
import { checkSubscriptionLimit } from '@/lib/tariff/access-control'
const allowed = await checkSubscriptionLimit(companyId, 'shifts', currentCount)
if (!allowed) {
  return NextResponse.json({ error: 'Limit reached' }, { status: 403 })
}
```

### Webhook Signature Validation (Stripe)

```typescript
const signature = request.headers.get('stripe-signature')
const event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
// Jetzt ist event validiert ✅
```

---

## 📊 API Response Format

### Success (2xx)

```typescript
{
  data: any,
  success: true,
  timestamp: ISO8601
}
```

### Error (4xx/5xx)

```typescript
{
  error: string,
  code: 'COMPANY_NOT_FOUND' | 'INVALID_INPUT' | 'LIMIT_REACHED' | ...,
  status: number,
  details?: any
}
```

---

## 🚀 Häufige Bugs & Fixes

| Problem                              | Ursache                           | Fix                                   |
| ------------------------------------ | --------------------------------- | ------------------------------------- |
| `company_id` kommt null zurück       | Profil nicht mit company verlinkt | `user_companies` Table prüfen         |
| `subscription_status` immer inactive | Webhook nicht triggered           | Stripe Webhook-Setup prüfen           |
| Maps autocomplete funktioniert nicht | Google API Key fehlt              | `.env.local` prüfen                   |
| Email-Versand schlägt fehl           | Resend API Key oder Edge Function | Logs in Supabase Edge Function prüfen |
| CORS Error in Chat                   | Origin nicht in Allowed Origins   | Edge Function CORS Headers prüfen     |

---

## 📦 Deployments

### API Routes

```bash
pnpm build  # Next.js Build (API Routes included)
pnpm start  # Local: npm start, Production: Vercel
```

### Edge Functions

```bash
supabase functions deploy ai-chat
supabase functions deploy auth/create-driver
supabase functions deploy team/invite
```

---

_Letzte Aktualisierung: 08.12.2025_
