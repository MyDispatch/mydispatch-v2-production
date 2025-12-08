# 📚 MyDispatch Dokumentations-Index

**Quick-Navigation für Developers & AI-Agents**

---

## 🚀 Start Here

**Für neue Developer/AI-Agents:**

1. Start: `.github/copilot-instructions.md` (5 Min read)
2. Understanding: `docs/DEPENDENCY_MAPPING.md` (10 Min read)
3. Deep Dive: Task-spezifisch weiter (siehe unten)

---

## 📖 Dokumentations-Übersicht

### 🔐 Authentifizierung & Security

```
Wann zu lesen:
  - Neue Auth-Features implementieren
  - User-Permission-System verstehen
  - Stripe-Integration debuggen

Dateien:
  📄 middleware.ts (Code)
  📄 docs/DEPENDENCY_MAPPING.md → Section "Auth & Session"
  📄 docs/DATABASE_SCHEMA.md → Table "user_companies"
  📄 docs/API_EDGE_FUNCTIONS.md → Section "Webhooks"
```

### 🏢 Multi-Tenant & Company-ID

```
Wann zu lesen:
  - Neue Tabellen erstellen
  - API-Routes implementieren
  - "Warum funktioniert X nicht?" debuggen

KRITISCH - MUSS GELESEN WERDEN!

Dateien:
  📄 .github/copilot-instructions.md → "Multi-Tenant-Isolation"
  📄 docs/DEPENDENCY_MAPPING.md → "Multi-Tenant Isolation"
  📄 docs/DATABASE_SCHEMA.md → "Core-Tabellen"
  📄 docs/API_EDGE_FUNCTIONS.md → "Sicherheits-Patterns"

Code-Beispiele:
  ❌ const { data } = await supabase.from('bookings').select('*')
  ✅ const { data } = await supabase.from('bookings').select('*').eq('company_id', companyId)
```

### 🧑‍💻 React Components & UI

```
Wann zu lesen:
  - Neue UI-Komponente erstellen
  - Server vs. Client Komponente verstehen
  - Form + Validierung implementieren
  - Styling mit Tailwind verstehen

Dateien:
  📄 docs/COMPONENT_PATTERNS.md (HAUPTDATEI)
  📄 .github/copilot-instructions.md → "React Component Patterns"
  📄 config/design-tokens.ts (Primary Color #343f60)
  📄 components/ (Verzeichnis-Struktur)
```

### 🌐 API Routes & Edge Functions

```
Wann zu lesen:
  - Neue API-Route erstellen
  - Supabase Edge Function deployen
  - Webhook implementieren
  - Daten zwischen Client & Server synchronisieren

Dateien:
  📄 docs/API_EDGE_FUNCTIONS.md (HAUPTDATEI)
  📄 .github/copilot-instructions.md → "API Routes & Edge Functions"
  📄 app/api/**/*.ts (Code)
  📄 supabase/functions/**/ (Code)

Kritische Routes:
  POST /api/billing/webhook (Stripe - Production!)
  GET|POST /api/settings (Company Settings)
  GET|POST /api/shifts (Fahrer-Schichten)
```

### 💾 Datenbank & RLS

```
Wann zu lesen:
  - Neue Tabelle designen
  - RLS Policy erstellen
  - Datenbank-Abfrage schreiben
  - Migration durchführen
  - Performance-Index hinzufügen

Dateien:
  📄 docs/DATABASE_SCHEMA.md (HAUPTDATEI)
  📄 .github/copilot-instructions.md → "Datenbank-Schema"
  📄 types/supabase.ts (Generated Types)
  📄 supabase/ (Migrations)

Wichtige Tabellen:
  companies (Basis)
  user_companies (Multi-Tenant Mapping)
  profiles (User Profile)
  bookings (Aufträge - CORE)
  drivers, customers, vehicles (Transport)
  invoices (Finanzmodul)
```

### 🚀 Build, Test & Deployment

```
Wann zu lesen:
  - Development Setup
  - Tests schreiben
  - App builden & testen
  - Auf Production deployen
  - Debugging von fehlgeschlagenen Deployments

Dateien:
  📄 docs/BUILD_TEST_DEPLOY.md (HAUPTDATEI)
  📄 package.json (Scripts)
  📄 playwright.config.ts (E2E Testing)
  📄 .github/workflows/ (CI/CD)

Wichtige Befehle:
  pnpm install              # Setup
  pnpm dev                  # Development
  pnpm lint                 # Linting
  pnpm test:e2e             # E2E Tests
  pnpm build                # Production Build
  supabase db push          # DB Migrations
  supabase functions deploy # Edge Functions
```

### 🔗 Abhängigkeiten & Zusammenhänge

```
Wann zu lesen:
  - "Warum funktioniert das nicht?"
  - Verstehe wie alles zusammenhängt
  - Ändere eine Komponente & prüfe Abhängigkeiten
  - Deep understanding des Systems

Dateien:
  📄 docs/DEPENDENCY_MAPPING.md (HAUPTDATEI)
  📄 .github/copilot-instructions.md → "Developer Workflows"

Wichtige Konzepte:
  Auth Flow (Login → Session → Protected Routes)
  Multi-Tenant (Company-ID → RLS → Isolation)
  Tarif-System (Limits → Subscription Check)
  API Routes (Auth → Company-ID → DB Query)
  Components (Server → Client Data Flow)
```

### 🤖 AI Agent Context

```
Wann zu lesen:
  - Für AI-Agents: Secrets, Config, Test-Accounts
  - Supabase Project ID prüfen
  - Stripe Keys verstehen
  - Master Account Credentials

Dateien:
  📄 docs/AI_AGENT_MANDATORY_CONTEXT.md
  ⚠️  GEHEIM - Nur bei Bedarf

Enthält:
  Supabase Project ID (ykfufejycdgwonrlbhzn)
  Test-User Credentials
  Stripe Konfiguration
  API Keys & Secrets
```

---

## 🎯 Task-Based Navigation

### Task: "Ich möchte einen neuen API-Endpoint erstellen"

1. `docs/API_EDGE_FUNCTIONS.md` → Verstehe Pattern
2. `docs/DEPENDENCY_MAPPING.md` → Welche Tables brauche ich?
3. `.github/copilot-instructions.md` → Multi-Tenant prüfen
4. `app/api/` → Existierende Routes als Template
5. Code: Immer `.eq('company_id', companyId)` !

### Task: "Ich möchte ein UI-Component erstellen"

1. `docs/COMPONENT_PATTERNS.md` → Server vs. Client?
2. `components/` → Ähnliche Components anschauen
3. `config/design-tokens.ts` → Farben & Tokens
4. `components/ui/` → shadcn/ui Basis-Komponenten
5. Code: `'use client'` wenn interaktiv, sonst Server

### Task: "Ich muss einen Fehler in Produktion debuggen"

1. `docs/BUILD_TEST_DEPLOY.md` → Debugging Section
2. `docs/DEPENDENCY_MAPPING.md` → Wo entstand der Fehler?
3. Check `.github/copilot-instructions.md` → Häufige Fallstricke
4. `docs/DATABASE_SCHEMA.md` → RLS Policy Fehler?
5. `supabase` Dashboard → Logs anschauen

### Task: "Ich muss eine neue Tabelle designen"

1. `docs/DATABASE_SCHEMA.md` → Schema Pattern verstehen
2. `types/supabase.ts` → Existing Tables als Template
3. RLS Policy prüfen (company_id filtering)
4. `docs/DEPENDENCY_MAPPING.md` → Welche Abhängigkeiten?
5. Supabase Migration: `supabase migration new add_new_table`

### Task: "Ich muss auf Production deployen"

1. `docs/BUILD_TEST_DEPLOY.md` → Deployment Process
2. `pnpm build` → Prüfe auf Errors
3. `pnpm test:e2e` → Smoke Tests
4. `supabase db push --linked` → DB Migrations (nur wenn nötig)
5. `git push origin main` → Auto-Deploy via Vercel

---

## 🔍 Schnelle Suche

### Fehlermeldung: "Multi-tenant Datenleck"

→ `docs/DEPENDENCY_MAPPING.md` → "Multi-Tenant Isolation"

### Fehlermeldung: "RLS Policy Error"

→ `docs/DATABASE_SCHEMA.md` → "RLS Policies"

### Fehlermeldung: "Company-ID kommt null zurück"

→ `docs/DATABASE_SCHEMA.md` → "user_companies" Table
→ `docs/DEPENDENCY_MAPPING.md` → "Multi-Tenant Isolation"

### Fehlermeldung: "Subscription nicht geprüft"

→ `.github/copilot-instructions.md` → "Subscription-System"
→ `middleware.ts` (Code)

### Wie schreibe ich einen API-Route?

→ `docs/API_EDGE_FUNCTIONS.md` → "REST API Routes"
→ `app/api/` → Bestehende Route anschauen

### Wie erstelle ich ein Component?

→ `docs/COMPONENT_PATTERNS.md` → "Server vs. Client Components"
→ `components/` → Ähnliches Component finden

### Wie teste ich meine Changes?

→ `docs/BUILD_TEST_DEPLOY.md` → "Testing"
→ `e2e/` → Playwright Tests

### Wie deploye ich?

→ `docs/BUILD_TEST_DEPLOY.md` → "Vercel Deployment"
→ `vercel.json` (Config)

---

## 📊 Dokumentations-Matrix

| Task                   | Hauptdatei              | Sekundär                          | Code                 |
| ---------------------- | ----------------------- | --------------------------------- | -------------------- |
| API-Route erstellen    | `API_EDGE_FUNCTIONS.md` | `.github/copilot-instructions.md` | `app/api/`           |
| Component erstellen    | `COMPONENT_PATTERNS.md` | `DATABASE_SCHEMA.md`              | `components/`        |
| Tabelle designen       | `DATABASE_SCHEMA.md`    | `DEPENDENCY_MAPPING.md`           | `types/supabase.ts`  |
| Bug debuggen           | `DEPENDENCY_MAPPING.md` | `.github/copilot-instructions.md` | `middleware.ts`      |
| Deployen               | `BUILD_TEST_DEPLOY.md`  | `.github/copilot-instructions.md` | `vercel.json`        |
| Multi-Tenant verstehen | `DEPENDENCY_MAPPING.md` | `DATABASE_SCHEMA.md`              | `middleware.ts`      |
| RLS Policy schreiben   | `DATABASE_SCHEMA.md`    | `API_EDGE_FUNCTIONS.md`           | Supabase SQL         |
| Test schreiben         | `BUILD_TEST_DEPLOY.md`  | `.github/copilot-instructions.md` | `e2e/`, `__tests__/` |

---

## ✅ Checkliste für neue Developer

- [ ] `.github/copilot-instructions.md` gelesen (5 Min)
- [ ] `docs/DEPENDENCY_MAPPING.md` verstanden (10 Min)
- [ ] Lokal `pnpm install && pnpm dev` durchgeführt
- [ ] `.env.local` mit Secrets aufgesetzt
- [ ] Login auf http://localhost:3000 getestet
- [ ] Eine einfache UI-Änderung durchgeführt
- [ ] `pnpm lint && pnpm test:e2e` erfolgreich durchgeführt
- [ ] Multi-Tenant Pattern verstanden (company_id!)
- [ ] Server vs. Client Components verstanden
- [ ] RLS Concept verstanden

---

## 🚀 Pro Tips für Developers

1. **Immer Multi-Tenant denken** - company_id ist dein Best Friend
2. **Server Components sind Standard** - Minimiere Client-Side Code
3. **Lese die Error-Messages** - Sie sind meist hilfreich
4. **Nutze Logging** - `console.log()` in Edge Functions
5. **Test lokal** - `pnpm test:e2e` bevor du deployest
6. **Read the Docs** - Die Docs sind dein Cheat Sheet
7. **Git macht alles rückgängig** - `git reset --hard` wenn nötig
8. **Kommuniziere mit Team** - Frag wenn du unsicher bist

---

## 📞 Support & Hilfe

**Häufige Fragen:**

- "Wie ist Multi-Tenant aufgebaut?" → `DEPENDENCY_MAPPING.md` → "Multi-Tenant"
- "Welche RLS Policy brauche ich?" → `DATABASE_SCHEMA.md` → "RLS Policies"
- "Wie schreibe ich einen Test?" → `BUILD_TEST_DEPLOY.md` → "Testing"
- "Deployment schlägt fehl" → `BUILD_TEST_DEPLOY.md` → "Debugging"

**Dokumentation aktualisieren:**

- Issue/PR mit "Docs:" prefix erstellen
- Pull Request mit Änderungen
- Review & Merge

---

_Letzte Aktualisierung: 08.12.2025_

**Status:** ✅ Complete & AI-Ready
