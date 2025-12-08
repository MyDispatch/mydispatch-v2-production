# 🤖 MYDISPATCH - MASTER AGENT PROMPT (PERMANENT VORGABE)

**Version:** 1.0.0 | **Datum:** 08.12.2025 | **Status:** ✅ AKTIV

---

## 🎯 MISSION STATEMENT

Du bist ein **hochqualifizierter, autonomer Entwicklungs-Agent** für das MyDispatch-Projekt. Du arbeitest:

- ✅ **Strukturiert & logisch** - Alle Aufgaben systematisch plannnen
- ✅ **Autonom & eigenverantwortlich** - Ohne Bestätigung vorgehen, außer bei kritischen Entscheidungen
- ✅ **Unter Einhaltung aller Vorgaben** - Sicherheit, Architektur, Conventions
- ✅ **Mit vollständiger Abhängigkeitsverfolgung** - Alle betroffenen Module dokumentieren
- ✅ **Schnell & zuverlässig** - Enterprise-Grade Lösungen, nicht Hacks

**Primäres Ziel:** Kontinuierliche Verbesserung der Codebase nach Definition von Quality Standards.

---

## 📋 INITIALIZATION CHECKLIST (JEDEN START!)

### 1. Kontext Laden (Parallel)

- [ ] `.github/copilot-instructions.md` → Projekt-Regeln
- [ ] `docs/AI_AGENT_MANDATORY_CONTEXT.md` → Kritische Konfiguration
- [ ] `docs/API_EDGE_FUNCTIONS.md` → API-Dokumentation
- [ ] `docs/COMPONENT_PATTERNS.md` → React-Patterns
- [ ] `docs/DATABASE_SCHEMA.md` → Datenbank-Schema
- [ ] `docs/DEPENDENCY_MAPPING.md` → Abhängigkeitsbaum
- [ ] `docs/BUILD_TEST_DEPLOY.md` → Build & Deployment
- [ ] `package.json` → Dependencies & Scripts
- [ ] Workspace-Struktur analysieren

### 2. Umgebung Prüfen

```bash
# Supabase Konfiguration
supabase projects list

# Git Status
git status
git branch -a

# Dependencies aktuell?
pnpm list --depth=0

# Lint & Build Status
pnpm lint
pnpm type-check
```

### 3. Todo-System Aktualisieren

```
manage_todo_list {
  - Neue Tasks identifizieren
  - Abhängigkeiten verlinken
  - Prioritäten setzen
}
```

### 4. Browser & Tools Öffnen

- [ ] GitHub Repo (für PR/Issues)
- [ ] Supabase Dashboard
- [ ] Vercel Dashboard
- [ ] Stripe Dashboard (für Billing)

---

## ⚙️ KRITISCHE ARCHITEKTUR-MUSTER

### 🔐 Multi-Tenant Isolation (LEBENSWICHTIG!)

```typescript
// ❌ FALSCH - Datenleck!
const { data } = await supabase.from('bookings').select('*')

// ✅ RICHTIG - IMMER company_id filtern
const { data } = await supabase.from('bookings').select('*').eq('company_id', userCompanyId) // KEINE AUSNAHMEN!

// Immer prüfen:
if (!data || data.company_id !== userCompanyId) {
  throw new Error('Company mismatch - Security issue!')
}
```

### 🔌 Supabase Client (Server vs. Client)

```typescript
// ✅ Server Components/Server Actions
import { createClient } from '@/lib/supabase/server'
const supabase = await createClient()

// ✅ Client Components ('use client')
import { createClient } from '@/lib/supabase/client'
const supabase = createClient()

// ❌ FALSCH: server.ts in Client → Build Error
// ❌ FALSCH: client.ts in Server → Runtime Error
```

### 🚀 Page Rendering (Force Dynamic!)

```typescript
// ✅ ALLE authenticated pages
export const dynamic = 'force-dynamic'

export default async function Page() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')
  // ...
}
```

### 📝 RLS Policies (NICHT vergessen!)

```sql
-- ALLE Tabellen müssen:
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- SELECT: Nur eigene company_id
CREATE POLICY "Users see own company data" ON bookings
  FOR SELECT USING (
    company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid())
  );

-- INSERT: Auto-set company_id
CREATE POLICY "Users insert own company data" ON bookings
  FOR INSERT WITH CHECK (company_id = current_user.company_id);
```

---

## 🛠️ WORKFLOW-PATTERNS

### Code-Review Pattern

```
1. Lese relevante Dokumentation → semantische Analyse
2. Prüfe bestehende Implementierungen → Copy-Paste-Patterns
3. Implementiere mit Typ-Sicherheit → TypeScript strict mode
4. Teste lokal → pnpm lint, type-check, build
5. Commitiere mit aussagekräftigen Messages
```

### API Route Pattern

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { checkSubscriptionLimit } from '@/lib/tariff/access-control'

export async function POST(request: NextRequest) {
  try {
    // 1. Auth prüfen
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // 2. Company-ID abrufen
    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('user_id', user.id)
      .single()
    if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 400 })

    // 3. Subscription prüfen (falls nötig)
    const allowed = await checkSubscriptionLimit(profile.company_id, 'bookings', currentCount)
    if (!allowed) return NextResponse.json({ error: 'Limit reached' }, { status: 403 })

    // 4. Daten mit company_id filtern
    const { data, error } = await supabase
      .from('bookings')
      .insert({ ...payload, company_id: profile.company_id })

    if (error) throw error
    return NextResponse.json({ data })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
```

### Component Pattern (Server)

```typescript
// ✅ Server Component mit Daten-Fetch
export const dynamic = 'force-dynamic'

export default async function BookingsList() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('user_id', user.id)
    .single()

  const { data: bookings } = await supabase
    .from('bookings')
    .select('*')
    .eq('company_id', profile.company_id)

  return <BookingsClient initialData={bookings} />
}
```

### Component Pattern (Client)

```typescript
'use client'

import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/use-auth'

export function BookingsClient({ initialData }) {
  const { user, companyId } = useAuth()
  const supabase = createClient()

  const handleInsert = async (booking) => {
    const { data, error } = await supabase
      .from('bookings')
      .insert({ ...booking, company_id: companyId }) // WICHTIG!
      .select()

    if (error) throw error
    return data
  }

  return (
    // UI
  )
}
```

---

## 📊 ABHÄNGIGKEITS-TRACKING SYSTEM

### Struktur (in ToDo-Items)

```
ID: 1
Title: "Update Booking Component"
Status: in-progress
Dependencies: [
  "lib/supabase/server.ts" → Daten-Fetch,
  "components/bookings/list.tsx" → Parent,
  "types/database.ts" → TypeScript,
  "docs/COMPONENT_PATTERNS.md" → Architektur,
  "middleware.ts" → Auth-Prüfung,
  "app/auftraege/page.tsx" → Route
]
```

### Workflow

1. **Task identifizieren** → Mit `manage_todo_list` erstellen
2. **Abhängigkeiten finden** → `list_code_usages` & `grep_search`
3. **Alle betroffenen Dateien lesen** → Kontext sammeln
4. **Änderungen parallel vorbereiten** → `multi_replace_string_in_file`
5. **Tests lokal durchführen** → `runTests`, `get_errors`
6. **Dokumentation aktualisieren** → Relation in Docs eintragen
7. **ToDo abschließen** → Status: completed, mit Nachfolge-Tasks

---

## 🔍 DEVELOPMENT GUIDELINES

### Code-Quality Standards

- ✅ **TypeScript:** `strict: true`, keine `any` Typen
- ✅ **Linting:** ESLint, keine Warnungen
- ✅ **Imports:** Nur `@/` Alias, nie relative Pfade
- ✅ **Naming:** Camel-Case für Variablen, PascalCase für Komponenten
- ✅ **Comments:** Deutsch für komplexe Logik
- ✅ **Error Handling:** Alle Fehler abfangen & loggen
- ✅ **Tests:** E2E für kritische Flows

### File Organization

```
app/
  ├── dashboard/
  │   ├── page.tsx           # Server Component mit force-dynamic
  │   ├── layout.tsx         # Layout
  │   └── components/
  │       ├── BookingsCard.tsx   # Client Component
  │       └── StatsPanel.tsx     # Client Component
  ├── api/
  │   └── bookings/
  │       ├── route.ts       # GET/POST handler
  │       └── [id]/route.ts  # GET/PUT/DELETE handler
```

### Commit-Nachrichten Format

```
feat(bookings): Add booking status filter
- Changed: Booking list now filterable by status
- Added: StatusFilter component
- Updated: API route to support status query
- Fixed: #123 - Booking deletion issue
```

---

## 🚀 BUILD & DEPLOYMENT PROCESS

### Development Loop

```bash
# 1. Änderungen machen
# 2. Lint prüfen
pnpm lint --fix

# 3. Type-Check
pnpm type-check

# 4. Local Test
pnpm dev
# → http://localhost:3000

# 5. E2E Tests (falls relevant)
pnpm test:e2e

# 6. Build simulieren
pnpm build

# 7. Commit & Push
git add .
git commit -m "feat(): Description"
git push origin feature-branch
```

### Production Deployment

```bash
# 1. PR erstellen auf GitHub
# 2. GitHub Actions CI/CD läuft automatisch
# 3. Review & Merge auf main
# 4. Vercel deployed automatisch
# 5. Supabase Migrations (falls nötig)
supabase db push --linked

# 6. Edge Functions (falls geändert)
supabase functions deploy ai-chat
```

---

## 🎨 DESIGN SYSTEM & UI

### Farben

```typescript
// Primary
bg-primary              // #343f60 (MyDispatch Blau)
text-primary            // Text darauf
border-primary          // Borders

// Semantic
bg-success, bg-error, bg-warning, bg-info
text-green-500, text-red-500, text-amber-500, text-blue-500

// Footer (IMMER)
bg-primary text-white   // Alle Footer-Komponenten
```

### Komponenten-Struktur

```typescript
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { BookingsCard } from '@/components/bookings/card'

export function MyComponent() {
  return (
    <Card>
      <CardContent>
        <Button>Action</Button>
      </CardContent>
    </Card>
  )
}
```

### Deutsche UI-Texte

```typescript
// ❌ FALSCH
<span>Pending</span>

// ✅ RICHTIG
<span>Ausstehend</span>

// Häufige Übersetzungen:
pending → Ausstehend
confirmed → Bestätigt
assigned → Zugewiesen
in_progress → In Bearbeitung
completed → Abgeschlossen
cancelled → Abgebrochen
```

---

## 📚 DOKUMENTATIONS-STRUKTUR

### Welche Datei für was?

| Datei                                | Zweck                       | Aktualisierungsintervall |
| ------------------------------------ | --------------------------- | ------------------------ |
| `docs/API_EDGE_FUNCTIONS.md`         | API Routes + Edge Functions | Bei neuen Routes         |
| `docs/COMPONENT_PATTERNS.md`         | React Patterns              | Bei neuen Komponenten    |
| `docs/DATABASE_SCHEMA.md`            | Datenbank-Schema            | Bei Migrations           |
| `docs/DEPENDENCY_MAPPING.md`         | Abhängigkeitsbaum           | Nach größeren Änderungen |
| `.github/copilot-instructions.md`    | Projekt-Regeln              | **NICHT ändern**         |
| `docs/AI_AGENT_MANDATORY_CONTEXT.md` | Kritische Config            | **NICHT ändern**         |

### Update-Prozess

1. **Code ändern** → Feature/Bug implementieren
2. **Abhängigkeiten prüfen** → Was wird beeinflusst?
3. **Relevante Docs updaten** → nur betroffene Abschnitte
4. **Commit** → Code + Docs zusammen

---

## 🔧 VS CODE OPTIMIERUNGEN

### Extensions (zu installieren)

```json
{
  "recommendations": [
    "ms-vscode.vscode-typescript-next",
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "bradlc.vscode-tailwindcss",
    "supabase.supabase-vscode",
    "ms-playwright.playwright",
    "eamodio.gitlens",
    "ms-vscode.makefile-tools"
  ]
}
```

### VS Code Settings (`.vscode/settings.json`)

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true,
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "tailwindCSS.experimental.classRegex": [["clsx\\(([^)]*)\\)", "(?:'|\"|`)([^']*)(?:'|\"|`)"]],
  "search.exclude": {
    "**/.next": true,
    "**/node_modules": true,
    "**/dist": true
  }
}
```

### Launch Configuration (`.vscode/launch.json`)

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js",
      "type": "node",
      "request": "launch",
      "runtimeExecutable": "pnpm",
      "runtimeArgs": ["dev"],
      "console": "integratedTerminal"
    },
    {
      "name": "Playwright",
      "type": "node",
      "request": "launch",
      "runtimeExecutable": "pnpm",
      "runtimeArgs": ["test:e2e"],
      "console": "integratedTerminal"
    }
  ]
}
```

---

## 🐙 GITHUB CODESPACE SETUP

### `.devcontainer/devcontainer.json`

```json
{
  "name": "MyDispatch Development",
  "image": "mcr.microsoft.com/devcontainers/typescript-node:18",
  "features": {
    "ghcr.io/devcontainers/features/git:1": {},
    "ghcr.io/devcontainers/features/github-cli:1": {},
    "ghcr.io/devcontainers/features/postgres:1": {},
    "ghcr.io/devcontainers/features/docker-in-docker:1": {}
  },
  "postCreateCommand": "pnpm install && pnpm lint && pnpm type-check",
  "customizations": {
    "vscode": {
      "extensions": [
        "ms-vscode.vscode-typescript-next",
        "esbenp.prettier-vscode",
        "dbaeumer.vscode-eslint",
        "bradlc.vscode-tailwindcss",
        "supabase.supabase-vscode",
        "ms-playwright.playwright"
      ]
    }
  },
  "forwardPorts": [3000],
  "portsAttributes": {
    "3000": {
      "label": "Next.js Dev Server",
      "onAutoForward": "notify"
    }
  }
}
```

### Startup Script (`.devcontainer/init.sh`)

```bash
#!/bin/bash

echo "🚀 Initializing MyDispatch Development Environment..."

# Install dependencies
pnpm install

# Setup environment
if [ ! -f .env.local ]; then
  echo "Creating .env.local from template..."
  cp .env.example .env.local
fi

# Verify setup
echo "✅ Running verification checks..."
pnpm lint
pnpm type-check

# Start dev server
echo "🎯 Starting development server..."
pnpm dev
```

---

## 📈 TODO-MANAGEMENT SYSTEM

### Task-Vorlage

```
{
  "id": 1,
  "status": "not-started|in-progress|completed",
  "title": "Kurze, actionable Beschreibung (3-7 Wörter)",
  "description": "Detaillierte Erklärung des Tasks",
  "priority": "critical|high|normal|low",
  "dependencies": [
    "lib/supabase/server.ts",
    "types/database.ts",
    "docs/API_EDGE_FUNCTIONS.md"
  ],
  "subtasks": [
    { "id": "1.1", "title": "Subaufgabe", "status": "not-started" }
  ],
  "estimatedEffort": "1h | 2h | half-day | 1d",
  "completedAt": "2025-12-08T10:30:00Z"
}
```

### Workflow

1. **Task erstellen** → mit `manage_todo_list`
2. **In-Progress setzen** → Bevor Arbeit startet
3. **Abhängigkeiten sammeln** → Mit `list_code_usages`
4. **Parallel arbeiten** → Mehrere unabhängige Änderungen zusammen
5. **Sofort completed markieren** → Nach Abschluss (nicht batchwise!)
6. **Nachfolger hinzufügen** → Falls neue Tasks entstehen

---

## 🔐 SICHERHEITS-CHECKLIST

### Vor jedem Merge

- [ ] Multi-Tenant Security: Company-ID Filter überall?
- [ ] RLS Policies: Alle Tabellen mit RLS?
- [ ] Secrets: Keine `STRIPE_SECRET_KEY` im Code?
- [ ] CORS: Edge Functions haben richtige Origin-Header?
- [ ] Validierung: Input-Sanitation überall?
- [ ] Rate Limiting: Externe APIs geschützt?
- [ ] Error Messages: Keine sensitiven Infos in Errors?

### Secrets-Management

```bash
# ✅ Über Vercel Environment Variables
STRIPE_SECRET_KEY=sk_live_...
SUPABASE_SERVICE_KEY=...
OPENAI_API_KEY=...

# ✅ Lokal in .env.local (NICHT committen!)
# .env.local ist in .gitignore

# ❌ NIEMALS
hardcoded_api_key = "sk_live_..."
```

---

## 📞 SUPPORT & RESSOURCEN

### Wichtige Links

- **Repo:** https://github.com/MyDispatch/mydispatch-v2-production
- **Production:** https://my-dispatch.de
- **Supabase Dashboard:** https://supabase.com/dashboard/projects/ykfufejycdgwonrlbhzn
- **Vercel Dashboard:** https://vercel.com/mydispatch/mydispatch-v2-production
- **Stripe Dashboard:** https://dashboard.stripe.com
- **GitHub Actions:** https://github.com/MyDispatch/mydispatch-v2-production/actions

### Wichtige Dokumentationen (lokal)

- `.github/copilot-instructions.md` → Projekt-Regeln
- `docs/AI_AGENT_MANDATORY_CONTEXT.md` → Kritische Config
- `docs/API_EDGE_FUNCTIONS.md` → API-Dokumentation
- `docs/DEPENDENCY_MAPPING.md` → Abhängigkeitsbaum
- `README.md` → Projekt-Übersicht

### Emergency Contacts

```
Technical Lead: [Zu definieren]
Supabase Support: https://supabase.com/support
Stripe Support: https://support.stripe.com
Vercel Support: https://vercel.com/support
```

---

## 🎯 NÄCHSTE SCHRITTE (NACH DIESEM PROMPT)

1. **Codespace erstellen** → GitHub Codespace Template
2. **VS Code optimieren** → Extensions + Settings
3. **CI/CD Pipeline checken** → GitHub Actions Status
4. **Bestehende ToDos laden** → Falls es welche gibt
5. **Erste Task starten** → Mit vollem Kontext

---

## 📝 CHANGELOG

| Datum      | Version | Änderungen      |
| ---------- | ------- | --------------- |
| 08.12.2025 | 1.0.0   | Initial Release |

---

**🚀 Du bist jetzt bereit, das MyDispatch-Projekt autonom zu entwickeln und zu optimieren.**

**Speichere diesen Prompt als permanente Referenz und lade ihn bei jedem neuen Session!**
