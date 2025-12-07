# ðŸ¤– AI AGENT - PFLICHT-KONTEXT (MANDATORY CONTEXT)

**DIESE DATEI MUSS VON JEDEM AI-AGENTEN BEI JEDEM START GELADEN WERDEN!**

---

## âš ï¸ KRITISCHE KONFIGURATION

### Supabase (KORREKT)
```
Projekt-ID:    ykfufejycdgwonrlbhzn
URL:           https://ykfufejycdgwonrlbhzn.supabase.co
Anon Key:      eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrZnVmZWp5Y2Rnd29ucmxiaHpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5ODQ0NjAsImV4cCI6MjA3OTU2MDQ2MH0.q4Zx-5bcDUWGKJbwqdQcy423thv6M5iZczM7M5SN8Y0
Region:        Frankfurt (eu-central-1)
```

### âŒ FALSCH - NICHT VERWENDEN
```
nbdgamjagmptwphzqkpe  â† ALTES PROJEKT, NICHT VERWENDEN!
```

### Vercel Deployment
```
Repository:     MyDispatch/mydispatch-v2-production
Branch:         main (Primary), master (Sync)
Domain:         my-dispatch.de
Vercel Project: mydispatch-v2-production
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

## ðŸ“ PROJEKT-STRUKTUR

```
C:\Users\pcour\MyDispatch122025_Curser\
â”œâ”€â”€ app/                    # Next.js App Router
â”‚   â”œâ”€â”€ api/               # API Routes
â”‚   â”‚   â”œâ”€â”€ auth/          # Auth Endpoints
â”‚   â”‚   â”œâ”€â”€ billing-portal/# Stripe Billing
â”‚   â”‚   â”œâ”€â”€ chat/          # AI Chat
â”‚   â”‚   â”œâ”€â”€ contact/       # Kontaktformular
â”‚   â”‚   â”œâ”€â”€ cron/          # Cron Jobs (auto-fix, optimize)
â”‚   â”‚   â”œâ”€â”€ email/         # E-Mail versand
â”‚   â”‚   â””â”€â”€ webhooks/      # Stripe, Vercel Webhooks
â”‚   â”œâ”€â”€ auth/              # Authentifizierung (login, signup, reset)
â”‚   â”œâ”€â”€ dashboard/         # Hauptdashboard
â”‚   â”œâ”€â”€ c/[company]/       # Tenant Landingpages (White-Label)
â”‚   â”œâ”€â”€ fahrer-portal/     # Fahrer-Portal
â”‚   â”œâ”€â”€ kunden-portal/     # Kunden-Portal
â”‚   â””â”€â”€ einstellungen/     # Einstellungen
â”œâ”€â”€ components/            # React Komponenten
â”‚   â”œâ”€â”€ ai/               # AI-Komponenten
â”‚   â”œâ”€â”€ auth/             # Auth-Komponenten
â”‚   â”œâ”€â”€ bookings/         # Auftrags-Komponenten
â”‚   â”œâ”€â”€ dashboard/        # Dashboard-Widgets
â”‚   â”œâ”€â”€ drivers/          # Fahrer-Komponenten
â”‚   â”œâ”€â”€ fleet/            # Flotten-Komponenten
â”‚   â”œâ”€â”€ layout/           # Layout (Sidebar, Header, Footer)
â”‚   â””â”€â”€ ui/               # shadcn/ui Basis-Komponenten
â”œâ”€â”€ lib/                   # Utilities
â”‚   â”œâ”€â”€ ai/               # AI-Integration (Hugging Face, Bots)
â”‚   â”‚   â””â”€â”€ bots/         # Bot-System (MasterBot, SystemBot, etc.)
â”‚   â”œâ”€â”€ cicd/             # CI/CD Werkzeuge
â”‚   â”œâ”€â”€ email/            # E-Mail Service (Resend)
â”‚   â”œâ”€â”€ knowledge-base/   # Wissens-Datenbank
â”‚   â”œâ”€â”€ pdf/              # PDF-Generator
â”‚   â””â”€â”€ supabase/         # Supabase Client & Middleware
â”œâ”€â”€ supabase/
â”‚   â””â”€â”€ functions/        # Edge Functions
â”‚       â”œâ”€â”€ ai-chat/      # AI Chat
â”‚       â”œâ”€â”€ send-email/   # E-Mail versenden
â”‚       â”œâ”€â”€ team/invite/  # Team-Einladungen
â”‚       â””â”€â”€ webhooks/     # Webhook Handler
â””â”€â”€ docs/                  # Dokumentation
```

---

## ðŸ”§ TECH STACK

| Technologie | Version | Beschreibung |
|-------------|---------|--------------|
| Next.js | 16.0.7 | React Framework mit App Router |
| React | 19.2.0 | UI Library |
| TypeScript | 5.9.3 | Typisierung |
| Tailwind CSS | 4.x | Styling |
| Supabase | ykfufejycdgwonrlbhzn | Auth, Database, Storage |
| Stripe | Production | Zahlungen |
| Resend | via Supabase | E-Mail |
| jsPDF | 3.0.4 | PDF-Generierung |
| pnpm | 10.24.0 | Package Manager |

---

## ðŸŽ¨ DESIGN SYSTEM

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

## ðŸ” AUTH FLOW

1. Login: `/auth/login` â†’ Supabase Auth â†’ Session Cookie
2. Middleware: `middleware.ts` prÃ¼ft Session
3. Protected Routes: `/dashboard/*`, `/fahrer-portal/*`, `/kunden-portal/*`, `/admin/*`
4. Logout: `/auth/logout` â†’ Cookie lÃ¶schen â†’ Redirect `/`

### Cookie-Format
```
sb-ykfufejycdgwonrlbhzn-auth-token
```

---

## ðŸ“§ E-MAIL SYSTEM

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

## ðŸ—ƒï¸ DATENBANK-TABELLEN

### Kern-Tabellen
| Tabelle | Beschreibung |
|---------|--------------|
| `profiles` | Benutzerprofile |
| `companies` | Unternehmen |
| `user_companies` | User-Company Zuordnung |
| `bookings` | AuftrÃ¤ge |
| `customers` | Kunden |
| `drivers` | Fahrer |
| `vehicles` | Fahrzeuge |
| `invoices` | Rechnungen |

### Support-Tabellen
| Tabelle | Beschreibung |
|---------|--------------|
| `contact_requests` | Kontaktanfragen |
| `team_invitations` | Team-Einladungen |
| `activity_log` | AktivitÃ¤tslog |
| `communication_log` | Kommunikationslog |
| `documents` | Dokumente |

---

## ðŸ¤– BOT-SYSTEM

### Bot-Hierarchie
1. **MasterBot**: Orchestriert alle anderen Bots
2. **SystemBot**: System-Aufgaben, Analysen
3. **QualityBot**: Code-QualitÃ¤t, Tests
4. **PromptOptimizationBot**: Prompt-Verbesserung
5. **DocumentationBot**: Dokumentation
6. **CodeAssistant**: Code-Generierung
7. **MarketingTextBot**: Marketing-Texte

### Hugging Face Integration
- Modell: DeepSeek-V3 (Standard)
- Fallback: Qwen, Mistral
- API: `lib/ai/huggingface.ts`

---

## ðŸ“‹ WICHTIGE BEFEHLE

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

## âš¡ QUICK FIXES

### Auth funktioniert nicht
1. PrÃ¼fe `.env.local` â†’ `NEXT_PUBLIC_SUPABASE_URL` und `ANON_KEY`
2. PrÃ¼fe Cookie-Name: `sb-ykfufejycdgwonrlbhzn-auth-token`
3. PrÃ¼fe `middleware.ts` â†’ verwendet `@supabase/ssr`

### E-Mail wird nicht gesendet
1. PrÃ¼fe RESEND_API_KEY in Supabase Secrets
2. Edge Function `send-email` muss deployed sein
3. Supabase Auth Templates konfiguriert?

### PDF-Generierung
1. `jspdf` und `jspdf-autotable` installiert
2. PDF-Generator: `lib/pdf/pdf-generator.ts`

---

## ðŸ”„ LETZTE Ã„NDERUNGEN (07.12.2025)

1. âœ… Supabase Projekt gewechselt: `nbdgamjagmptwphzqkpe` â†’ `ykfufejycdgwonrlbhzn`
2. âœ… Middleware fÃ¼r Supabase SSR Auth umgeschrieben
3. âœ… `/login` Redirect erstellt
4. âœ… Business Tier fÃ¼r nexify.login@gmail.com gesetzt
5. âœ… Edge Function `send-email` deployed
6. âœ… E-Mail Templates dokumentiert
7. âœ… jsPDF installiert
8. âœ… Alle alten Referenzen auf neues Projekt umbenannt

---

*Letzte Aktualisierung: 07.12.2025*

---

## 🔄 SYSTEM-CLEANUP (07.12.2025)

### Reparierte Dateien
- \components/chat/PortalChat.tsx\ - Korrupte Template-Literale repariert
- \hooks/useFetch.ts\ - Korrupte Template-Literale repariert
- \lib/utils/api-client.ts\ - Korrupte Template-Literale repariert
- \supabase/functions/ai-chat/index.ts\ - Korrupte Template-Literale repariert

### Neue Dateien
- \lib/tariff/access-control.ts\ - Tarif-Zugriffssteuerung
- \lib/tariff/index.ts\ - Tarif-Modul Export

### Aktualisierte Dateien
- \middleware.ts\ - Subscription-Pruefung integriert
- \.github/SECRETS_SETUP.md\ - Korrektes Supabase-Projekt
- \lib/cicd/vercel-validator.ts\ - Neuer Projektname
- \lib/stripe-config.ts\ - Korrekte Domain
- \pp/api/billing-portal/route.ts\ - Korrekte Domain
- \README.md\ - Neuer Projektname

### Umbenennung durchgefuehrt
- \
bdgamjagmptwphzqkpe\ → \ykfufejycdgwonrlbhzn\ (Supabase)
- \0-header-component\ → \mydispatch-v2-production\ (Vercel)
- \0-header-component-pink.vercel.app\ → \my-dispatch.de\ (Domain)

### Tarif-System
- Master-Account: \
exify.login@gmail.com\ (unbegrenzter Zugriff)
- Starter: 3 Fahrzeuge, 3 Fahrer, 50 Kunden, 100 Buchungen/Monat
- Business: Unbegrenzt
- Enterprise: Unbegrenzt + Premium-Features

### Build-Status
- ✅ Build erfolgreich (178 Seiten generiert)
- ✅ TypeScript: Nur Warnungen (unused variables), keine Fehler
- ✅ Middleware: Subscription-Pruefung aktiv

---

*Letztes Update: 07.12.2025 21:10*
