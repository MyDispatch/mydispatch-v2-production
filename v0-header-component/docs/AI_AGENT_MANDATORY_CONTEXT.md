# 🤖 AI AGENT - PFLICHT-KONTEXT (MANDATORY CONTEXT)

**DIESE DATEI MUSS VON JEDEM AI-AGENTEN BEI JEDEM START GELADEN WERDEN!**

---

## ⚠️ KRITISCHE KONFIGURATION

### Supabase (KORREKT)

```
Projekt-ID:    ykfufejycdgwonrlbhzn
URL:           https://ykfufejycdgwonrlbhzn.supabase.co
Anon Key:      eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrZnVmZWp5Y2Rnd29ucmxiaHpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5ODQ0NjAsImV4cCI6MjA3OTU2MDQ2MH0.q4Zx-5bcDUWGKJbwqdQcy423thv6M5iZczM7M5SN8Y0
Region:        Frankfurt (eu-central-1)
```

### ❌ FALSCH - NICHT VERWENDEN

```
nbdgamjagmptwphzqkpe  ← ALTES PROJEKT, NICHT VERWENDEN!
```

### Vercel Deployment

```
Repository:     MyDispatch/mydispatch-v2-production
Branch:         main (Primary), master (Sync)
Domain:         my-dispatch.de
Vercel Project: mydispatch-v2-production
Project-ID:     mydispatch-v2-production-k7xy
Owner:          mydispatchs-projects
```

### Vercel OIDC Claims (Production)

```
iss (Issuer):      https://oidc.vercel.com/mydispatchs-projects
aud (Audience):    https://vercel.com/mydispatchs-projects
sub (Subject):     owner:mydispatchs-projects:project:mydispatch-v2-production-k7xy:environment:production
scope:             owner:mydispatchs-projects:project:mydispatch-v2-production-k7xy:environment:production
```

### AI Gateway

```
CLOUDFLARE_AI_GATEWAY: vck_6o9Uo7apryD9ulOUA2sSwA4rnWDavnt96qH1JPWJbi4LyXtc5R0Itg1v
```

### Postgres Datenbank (Supabase)

```
POSTGRES_PASSWORD:           BYhr9zh4vOTsDXkm
POSTGRES_URL (Pooler):       postgres://postgres.ykfufejycdgwonrlbhzn:BYhr9zh4vOTsDXkm@aws-1-eu-central-1.pooler.supabase.com:6543/postgres?sslmode=require
POSTGRES_PRISMA_URL:         postgres://postgres.ykfufejycdgwonrlbhzn:BYhr9zh4vOTsDXkm@aws-1-eu-central-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true
POSTGRES_URL_NON_POOLING:    postgres://postgres.ykfufejycdgwonrlbhzn:BYhr9zh4vOTsDXkm@aws-1-eu-central-1.pooler.supabase.com:5432/postgres?sslmode=require
```

### Supabase Keys (Vollständig)

```
SUPABASE_PROJECT_ID:         ykfufejycdgwonrlbhzn
SUPABASE_URL:                https://ykfufejycdgwonrlbhzn.supabase.co
SUPABASE_ANON_KEY:           eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrZnVmZWp5Y2Rnd29ucmxiaHpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5ODQ0NjAsImV4cCI6MjA3OTU2MDQ2MH0.q4Zx-5bcDUWGKJbwqdQcy423thv6M5iZczM7M5SN8Y0
SUPABASE_SERVICE_ROLE_KEY:   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrZnVmZWp5Y2Rnd29ucmxiaHpuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Mzk4NDQ2MCwiZXhwIjoyMDc5NTYwNDYwfQ.j9vb-Vcp5VFpGTofFMkKgFP-wLVNtvlS1Cx0GDnll38
SUPABASE_JWT_SECRET:         qA/FVx0XbRVj1BeNr0ZfX6oTcvhTaKs4S9NUcJBa6PBUr2Ec6/lFJiNDE3p6OnzgE421MyIaGlF9Q8f8rduxYw==
```

### Supabase Client Beispiele

**JavaScript/Node.js:**

```javascript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://ykfufejycdgwonrlbhzn.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrZnVmZWp5Y2Rnd29ucmxiaHpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5ODQ0NjAsImV4cCI6MjA3OTU2MDQ2MH0.q4Zx-5bcDUWGKJbwqdQcy423thv6M5iZczM7M5SN8Y0'
)
```

**cURL:**

```bash
curl 'https://ykfufejycdgwonrlbhzn.supabase.co/rest/v1/todos' \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrZnVmZWp5Y2Rnd29ucmxiaHpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5ODQ0NjAsImV4cCI6MjA3OTU2MDQ2MH0.q4Zx-5bcDUWGKJbwqdQcy423thv6M5iZczM7M5SN8Y0"
```

### Test-Benutzer

```
E-Mail:         nexify.login@gmail.com
Passwort:       1def!xO2022!!
User-ID:        a4dd8693-5f8a-46a7-90a6-5e9f867cd848
Role:           dispatcher
Company:        Master Admin Company
Company-ID:     a523a26b-32ba-4905-b097-5dc2c80e8bb6
Subscription:   business (active)
```

---

## 📁 PROJEKT-STRUKTUR

```
C:\Users\pcour\MyDispatch122025_Curser\
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── auth/          # Auth Endpoints
│   │   ├── billing-portal/# Stripe Billing
│   │   ├── chat/          # AI Chat
│   │   ├── contact/       # Kontaktformular
│   │   ├── cron/          # Cron Jobs (auto-fix, optimize)
│   │   ├── email/         # E-Mail versand
│   │   └── webhooks/      # Stripe, Vercel Webhooks
│   ├── auth/              # Authentifizierung (login, signup, reset)
│   ├── dashboard/         # Hauptdashboard
│   ├── c/[company]/       # Tenant Landingpages (White-Label)
│   ├── fahrer-portal/     # Fahrer-Portal
│   ├── kunden-portal/     # Kunden-Portal
│   └── einstellungen/     # Einstellungen
├── components/            # React Komponenten
│   ├── ai/               # AI-Komponenten
│   ├── auth/             # Auth-Komponenten
│   ├── bookings/         # Auftrags-Komponenten
│   ├── dashboard/        # Dashboard-Widgets
│   ├── drivers/          # Fahrer-Komponenten
│   ├── fleet/            # Flotten-Komponenten
│   ├── layout/           # Layout (Sidebar, Header, Footer)
│   └── ui/               # shadcn/ui Basis-Komponenten
├── lib/                   # Utilities
│   ├── ai/               # AI-Integration (Hugging Face, Bots)
│   │   └── bots/         # Bot-System (MasterBot, SystemBot, etc.)
│   ├── cicd/             # CI/CD Werkzeuge
│   ├── email/            # E-Mail Service (Resend)
│   ├── knowledge-base/   # Wissens-Datenbank
│   ├── pdf/              # PDF-Generator
│   └── supabase/         # Supabase Client & Middleware
├── supabase/
│   └── functions/        # Edge Functions
│       ├── ai-chat/      # AI Chat
│       ├── send-email/   # E-Mail versenden
│       ├── team/invite/  # Team-Einladungen
│       └── webhooks/     # Webhook Handler
└── docs/                  # Dokumentation
```

---

## 🔧 TECH STACK

| Technologie  | Version              | Beschreibung                   |
| ------------ | -------------------- | ------------------------------ |
| Next.js      | 16.0.7               | React Framework mit App Router |
| React        | 19.2.0               | UI Library                     |
| TypeScript   | 5.9.3                | Typisierung                    |
| Tailwind CSS | 4.x                  | Styling                        |
| Supabase     | ykfufejycdgwonrlbhzn | Auth, Database, Storage        |
| Stripe       | Production           | Zahlungen                      |
| Resend       | via Supabase         | E-Mail                         |
| jsPDF        | 3.0.4                | PDF-Generierung                |
| pnpm         | 10.24.0              | Package Manager                |

---

## 🎨 DESIGN SYSTEM

### Farben

```css
CI-Blau (Primary):  #343f60  /* bg-primary */
Akzent:             #2563eb  /* blue-600 */
Success:            #22c55e  /* green-500 */
Error:              #ef4444  /* red-500 */
Warning:            #f59e0b  /* amber-500 */
```

### Footer (alle Footer-Komponenten)

- Hintergrund: `bg-primary` (#343f60)
- Text: `text-white`
- Links: `text-white/80 hover:text-white`

---

## 🔐 AUTH FLOW

1. Login: `/auth/login` → Supabase Auth → Session Cookie
2. Middleware: `middleware.ts` prüft Session
3. Protected Routes: `/dashboard/*`, `/fahrer-portal/*`, `/kunden-portal/*`, `/admin/*`
4. Logout: `/auth/logout` → Cookie löschen → Redirect `/`

### Cookie-Format

```
sb-ykfufejycdgwonrlbhzn-auth-token
```

---

## 📧 E-MAIL SYSTEM

### Provider: Resend (via Supabase)

- Edge Function: `send-email`
- Template: `lib/email/unified-template.ts`
- Service: `lib/email/email-service.ts`

### Supabase Auth Templates

Alle Templates in: `docs/SUPABASE_EMAIL_TEMPLATES.md`

- Confirm signup
- Invite user
- Magic link
- Change email
- Reset password
- Reauthentication

---

## 🗃️ DATENBANK-TABELLEN

### Kern-Tabellen

| Tabelle          | Beschreibung           |
| ---------------- | ---------------------- |
| `profiles`       | Benutzerprofile        |
| `companies`      | Unternehmen            |
| `user_companies` | User-Company Zuordnung |
| `bookings`       | Aufträge               |
| `customers`      | Kunden                 |
| `drivers`        | Fahrer                 |
| `vehicles`       | Fahrzeuge              |
| `invoices`       | Rechnungen             |

### Support-Tabellen

| Tabelle             | Beschreibung      |
| ------------------- | ----------------- |
| `contact_requests`  | Kontaktanfragen   |
| `team_invitations`  | Team-Einladungen  |
| `activity_log`      | Aktivitätslog     |
| `communication_log` | Kommunikationslog |
| `documents`         | Dokumente         |

---

## 🤖 BOT-SYSTEM

### Bot-Hierarchie

1. **MasterBot**: Orchestriert alle anderen Bots
2. **SystemBot**: System-Aufgaben, Analysen
3. **QualityBot**: Code-Qualität, Tests
4. **PromptOptimizationBot**: Prompt-Verbesserung
5. **DocumentationBot**: Dokumentation
6. **CodeAssistant**: Code-Generierung
7. **MarketingTextBot**: Marketing-Texte

### Hugging Face Integration

- Modell: DeepSeek-V3 (Standard)
- Fallback: Qwen, Mistral
- API: `lib/ai/huggingface.ts`

---

## 📋 WICHTIGE BEFEHLE

```bash
# Development
pnpm dev                    # Dev Server mit Turbopack
pnpm build                  # Production Build
pnpm lint                   # ESLint

# Supabase
supabase functions deploy   # Edge Functions deployen
supabase db push           # Migrations anwenden

# Git
git push origin main       # Nach main pushen
git push origin master     # master synchron halten
```

---

## ⚡ QUICK FIXES

### Auth funktioniert nicht

1. Prüfe `.env.local` → `NEXT_PUBLIC_SUPABASE_URL` und `ANON_KEY`
2. Prüfe Cookie-Name: `sb-ykfufejycdgwonrlbhzn-auth-token`
3. Prüfe `middleware.ts` → verwendet `@supabase/ssr`

### E-Mail wird nicht gesendet

1. Prüfe RESEND_API_KEY in Supabase Secrets
2. Edge Function `send-email` muss deployed sein
3. Supabase Auth Templates konfiguriert?

### PDF-Generierung

1. `jspdf` und `jspdf-autotable` installiert
2. PDF-Generator: `lib/pdf/pdf-generator.ts`

---

## 🔄 LETZTE ÄNDERUNGEN (07.12.2025)

1. ✅ Supabase Projekt gewechselt: `nbdgamjagmptwphzqkpe` → `ykfufejycdgwonrlbhzn`
2. ✅ Middleware für Supabase SSR Auth umgeschrieben
3. ✅ `/login` Redirect erstellt
4. ✅ Business Tier für nexify.login@gmail.com gesetzt
5. ✅ Edge Function `send-email` deployed
6. ✅ E-Mail Templates dokumentiert
7. ✅ jsPDF installiert
8. ✅ Alle alten Referenzen auf neues Projekt umbenannt

---

_Letzte Aktualisierung: 07.12.2025_
