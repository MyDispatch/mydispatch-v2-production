# 📚 MyDispatch Dokumentations-Index

**Quick-Navigation für Developers & AI-Agents**

---

## 🚀 Start Here

**Für neue Developer/AI-Agents:**

1. Start: `.github/copilot-instructions.md` (5 Min read)
2. Architecture: `docs/ARCHITECTURE_MASTER.md` (12 Min read - NEW!)
3. System Profile: `docs/SYSTEM_REQUIREMENTS_PROFILE.md` (8 Min read - NEW!)
4. Understanding: `docs/DEPENDENCY_MAPPING.md` (10 Min read)
5. Deep Dive: Task-spezifisch weiter (siehe unten)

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

## 🏗️ NEW: Architektur-Dokumentation (Phase 8+)

### 📐 Vollständige System-Architektur

```
Wann zu lesen:
  - Gesamtsystem verstehen
  - Neue Feature planen & bewerten
  - Abhängigkeiten visualisieren
  - System-Design-Entscheidungen treffen

Dateien:
  📄 docs/ARCHITECTURE_MASTER.md (NEW - HAUPTDATEI)
    → High-Level System-Übersicht
    → Frontend/Backend/Database Architektur
    → Multi-Tenant Isolation (3-Layer)
    → Auth & Session Flow
    → Entity-Relationship Diagram (13 Tables)
    → API Route Map (alle 18+ Endpoints)
    → Externe Service-Integrationen
    → Realtime Subscription Flow
    → Stripe Payment Flow
    → Deployment Pipeline
    → Error Handling & Monitoring

Enthält: 12 ASCII-Schaltpläne, alle Patterns, alle Service-Verbindungen
```

### 🤖 MCP Server & AI Integration

```
Wann zu lesen:
  - AI-Agents in Projekt integrieren
  - HuggingFace/DeepSeek Models nutzen
  - MCP Server konfigurieren
  - Supabase MCP verwenden

Dateien:
  📄 docs/MCP_SERVER.md (NEW - HAUPTDATEI)
    → Was ist MCP?
    → Konfiguration & Setup
    → Service-Verbindungen (Supabase, HuggingFace, Stripe)
    → Verwendung mit AI-Agents
    → Health Checks & Monitoring
    → Troubleshooting

Enthält: MCP Architektur-Diagram, Service-Integration Patterns
```

### 📋 System-Anforderungsprofil

```
Wann zu lesen:
  - Alle gelösten Probleme aus Sessions 1-12 verstehen
  - Systemweite Anforderungen prüfen
  - Best Practices im Projekt finden
  - Für AI-Agents: Bekannte Lösungen

Dateien:
  📄 docs/SYSTEM_REQUIREMENTS_PROFILE.md (NEW - HAUPTDATEI)
    → Alle gelösten Probleme dokumentiert
    → Systemweites Anforderungsprofil
    → Implementierte Best Practices
    → Validierung & Qualitätsmetriken
    → Für AI-Agents: Häufigste Fehler & Lösungen

Enthält: Session-Archive, Lösungs-Patterns, Quality Scores
```

---

## 🏗️ Architektur & MCP (NEW)

| Bereich              | Datei                            | Zweck                                  |
| -------------------- | -------------------------------- | -------------------------------------- |
| **System-Übersicht** | `ARCHITECTURE_MASTER.md`         | Alle 12 Schaltpläne + 3-Layer Security |
| **MCP Integration**  | `MCP_SERVER.md`                  | HuggingFace, Supabase, Stripe APIs     |
| **Requirements**     | `SYSTEM_REQUIREMENTS_PROFILE.md` | Phase 1-12 Zusammenfassung             |
| **Dev Tools**        | `.vscode/tasks.json`             | VSCode Build/Test/Deploy Tasks         |
| **Supabase CLI**     | `supabase/config.toml`           | Projekt-Konfiguration                  |

---

## 🔍 Schnelle Suche (UPDATED)

### Architektur-Fragen

→ `docs/ARCHITECTURE_MASTER.md`

- "Wie ist das System aufgebaut?" → Section 1 (High-Level)
- "Wie funktioniert Multi-Tenant?" → Section 4 (3-Layer)
- "Wie ist der Auth-Flow?" → Section 5
- "Wie ist die Datenbank?" → Section 6 (ERD)
- "Alle API Routes?" → Section 7
- "Wie funktioniert Stripe?" → Section 10
- "Deployment Pipeline?" → Section 11

### MCP & AI-Agenten

→ `docs/MCP_SERVER.md`

- "Wie konfiguriere ich MCP?" → Section 2
- "Supabase MCP?" → Section 3
- "Stripe Webhooks?" → Section 3
- "HuggingFace Integration?" → Section 3
- "Wie nutze ich AI-Agents?" → Section 4
- "Health Checks?" → Section 5

### Gelöste Probleme & Best Practices

→ `docs/SYSTEM_REQUIREMENTS_PROFILE.md`

- "Session 11/12 Lösungen?" → Section 1
- "Security Requirements?" → Section 2
- "Best Practices Frontend?" → Section 3
- "Best Practices Backend?" → Section 3
- "Häufigste Fehler & Lösungen?" → Section 5

---

## 🎯 Task-Based Navigation (UPDATED)

### Task: "Ich muss die komplette Architektur verstehen"

1. `docs/ARCHITECTURE_MASTER.md` → Section 1 (High-Level)
2. `docs/ARCHITECTURE_MASTER.md` → Section 4 (Multi-Tenant)
3. `docs/ARCHITECTURE_MASTER.md` → Section 6 (Database)
4. `.github/copilot-instructions.md` → Lese Master-Kontext

### Task: "Ich will die Architektur erweitern"

1. `docs/ARCHITECTURE_MASTER.md` → Verstehe aktuelle Architektur
2. `docs/SYSTEM_REQUIREMENTS_PROFILE.md` → Anforderungen prüfen
3. `.github/copilot-instructions.md` → Security-Pattern
4. `docs/DATABASE_SCHEMA.md` → Datenbank-Changes

### Task: "Ich muss einen komplexen Bug fixen"

1. `docs/ARCHITECTURE_MASTER.md` → Welche Layer betroffen?
2. `docs/SYSTEM_REQUIREMENTS_PROFILE.md` → Ähnliches Problem gelöst?
3. `docs/DEPENDENCY_MAPPING.md` → Abhängigkeits-Analyse
4. `.github/copilot-instructions.md` → Multi-Tenant Check

---

## ✅ Checkliste für neue Developer (UPDATED)

- [ ] `.github/copilot-instructions.md` gelesen (5 Min)
- [ ] `docs/ARCHITECTURE_MASTER.md` überflogen (Sections 1+4) (10 Min)
- [ ] `docs/SYSTEM_REQUIREMENTS_PROFILE.md` überflogen (5 Min)
- [ ] `docs/DEPENDENCY_MAPPING.md` verstanden (10 Min)
- [ ] Lokal `pnpm install && pnpm dev` durchgeführt
- [ ] `.env.local` mit Secrets aufgesetzt
- [ ] Login auf http://localhost:3000 getestet
- [ ] Eine einfache UI-Änderung durchgeführt
- [ ] `pnpm lint && pnpm test:e2e` erfolgreich durchgeführt
- [ ] Multi-Tenant Pattern verstanden (company_id!)
- [ ] Server vs. Client Components verstanden
- [ ] RLS Concept verstanden
- [ ] 3-Layer Security verstanden (middleware + API + RLS)

---

## 📊 Dokumentations-Matrix (UPDATED)

| Task                | Hauptdatei               | Architektur              | Requirements             |
| ------------------- | ------------------------ | ------------------------ | ------------------------ |
| System verstehen    | `ARCHITECTURE_MASTER.md` | Alle Sections            | `SYSTEM_REQUIREMENTS.md` |
| Feature planen      | `ARCHITECTURE_MASTER.md` | Relevante Section        | `SYSTEM_REQUIREMENTS.md` |
| API-Route erstellen | `API_EDGE_FUNCTIONS.md`  | Section 3 (Backend)      | Section 2 (API Req.)     |
| Component erstellen | `COMPONENT_PATTERNS.md`  | Section 2 (Frontend)     | Section 3 (Best Pract.)  |
| Tabelle designen    | `DATABASE_SCHEMA.md`     | Section 6 (Database)     | Section 2 (DB Req.)      |
| Bug debuggen        | `DEPENDENCY_MAPPING.md`  | Section 4 (Multi-Tenant) | Section 5 (Known Issues) |
| Deployen            | `BUILD_TEST_DEPLOY.md`   | Section 11 (Pipeline)    | Security Check           |
| MCP verwenden       | `MCP_SERVER.md`          | Sections 2-4             | Not in Requirements      |

---

## 🚀 Pro Tips für Developers (UPDATED)

1. **Architektur zuerst** - Lese `ARCHITECTURE_MASTER.md` bevor du größere Changes machst
2. **Multi-Tenant denken** - company_id ist in JEDEM Query
3. **3-Layer Security** - middleware + API + RLS (Alle drei!)
4. **Server Components Standard** - Minimiere Client-Side Code
5. **Lese die Error-Messages** - Sie sind usually hilfreich
6. **Nutze Logging** - `console.log()` in Edge Functions
7. **Test lokal** - `pnpm test:e2e` bevor du deployest
8. **Read the Docs** - Docs sind aktuell & komplett
9. **Git macht alles rückgängig** - `git reset --hard` wenn nötig
10. **Kommuniziere mit Team** - Frag wenn du unsicher bist

---

_Letzte Aktualisierung: 09.12.2025 (Phase 8 Preparation)_

```

**Status:** ✅ Complete & AI-Ready
```
