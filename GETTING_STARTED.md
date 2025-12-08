# 🚀 GETTING STARTED - MASTER AGENT PROMPT

**Für neue Sessions mit dem AI Agent**

---

## ⚡ Quick Start (5 Minuten)

### 1. Prompt Laden

```
Kopiere aus: MASTER_AGENT_PROMPT.md
```

### 2. Kontext Laden

```bash
# Automatisch in Prompt enthalten
- docs/AI_AGENT_MANDATORY_CONTEXT.md ✅
- .github/copilot-instructions.md ✅
- docs/API_EDGE_FUNCTIONS.md ✅
- docs/DEPENDENCY_MAPPING.md ✅
```

### 3. Umgebung Check

```bash
cd C:\Users\pcour\MyDispatch_Fresh_Clone_20251208_212917
git status
pnpm list --depth=0
```

### 4. Development Server Starten

```bash
pnpm dev
# → http://localhost:3000
```

### 5. Erste Task Definieren

```bash
# Task-List aktualisieren
manage_todo_list {
  id: 1,
  status: "not-started",
  title: "Your Task Here",
  dependencies: [...]
}
```

---

## 📚 Dokumentations-Pfad

**Lese in dieser Reihenfolge:**

1. **MASTER_AGENT_PROMPT.md** (DIESE DATEI!)

   - Zentrale Vorgabe für alle Arbeit
   - Architektur-Muster
   - Workflow Guidelines

2. **.github/copilot-instructions.md** (Projekt-Regeln)

   - Tech Stack
   - Portal-Architektur
   - Kritische Fallstricke

3. **docs/AI_AGENT_MANDATORY_CONTEXT.md** (Konfiguration)

   - Supabase-Setup
   - Test-User
   - Design System

4. **docs/API_EDGE_FUNCTIONS.md** (API-Dokumentation)

   - REST Routes
   - Edge Functions
   - Webhook-Handler

5. **docs/COMPONENT_PATTERNS.md** (React-Patterns)

   - Server vs. Client Components
   - Styling-Guidelines
   - Custom Hooks

6. **docs/DATABASE_SCHEMA.md** (Datenbank)

   - Tabellen-Struktur
   - RLS Policies
   - Migrationen

7. **docs/DEPENDENCY_SYSTEM.md** (Abhängigkeiten)

   - Dependency Map
   - Impact Analysis
   - Tracking-Tools

8. **docs/CI_CD_WORKFLOWS.md** (Automatisierung)

   - GitHub Actions
   - Deployment Pipeline
   - Status Monitoring

9. **docs/QUALITY_ASSURANCE.md** (Standards)
   - Quality Gates
   - Code Standards
   - Testing-Vorgaben

---

## 🎯 Typisierte Tasks - Struktur

Jede Task sollte folgende Struktur haben:

```json
{
  "id": 1,
  "status": "not-started|in-progress|completed",
  "title": "Kurze, actionable Beschreibung (3-7 Wörter)",
  "description": "Detaillierte Erklärung",
  "category": "feature|bugfix|refactor|docs|test|infra",
  "priority": "critical|high|normal|low",
  "complexity": "1h|2h|half-day|1d",

  "dependencies": {
    "files": ["lib/supabase/server.ts", "types/database.ts"],
    "docs": ["docs/API_EDGE_FUNCTIONS.md", "docs/COMPONENT_PATTERNS.md"],
    "tasks": [2, 3]
  },

  "subtasks": [
    { "id": "1.1", "title": "Subtask", "status": "not-started" },
    { "id": "1.2", "title": "Subtask", "status": "not-started" }
  ],

  "acceptance_criteria": ["Feature X funktioniert", "Tests grün", "Docs aktualisiert"],

  "notes": "Zusätzliche Hinweise",
  "completedAt": null
}
```

---

## ✅ Workflow für einen Task

### Phase 1: Vorbereitung (5 min)

```bash
# 1. Task als "in-progress" markieren
manage_todo_list { id: 1, status: "in-progress" }

# 2. Relevante Dokumentationen laden
read_file docs/API_EDGE_FUNCTIONS.md
read_file docs/DEPENDENCY_SYSTEM.md

# 3. Abhängigkeiten finden
list_code_usages --symbolName="functionName"
grep_search --query="import.*module" --isRegexp=true
```

### Phase 2: Analyse (10 min)

```bash
# 1. Relevante Dateien lesen
read_file app/api/bookings/route.ts

# 2. Patterns verstehen
semantic_search "booking creation flow"

# 3. Fehler checken
get_errors filePaths:["app/api/bookings/route.ts"]
```

### Phase 3: Implementierung (variabel)

```bash
# 1. Code schreiben (parallel wo möglich)
replace_string_in_file {
  filePath: "app/api/bookings/route.ts",
  oldString: "...",
  newString: "..."
}

# 2. Tests schreiben/updaten
# 3. Dokumentation aktualisieren
```

### Phase 4: Validierung (5-10 min)

```bash
# 1. Linting
pnpm lint --fix

# 2. Type-Check
pnpm type-check

# 3. Build
pnpm build

# 4. Tests lokal
pnpm test:e2e (relevant)
```

### Phase 5: Abschluss (2 min)

```bash
# 1. Task completed markieren
manage_todo_list { id: 1, status: "completed" }

# 2. Commit & Push
git add .
git commit -m "feat(): Task description"
git push origin feature-branch

# 3. PR erstellen auf GitHub
# 4. Neue Tasks hinzufügen
```

---

## 🔧 Häufige Commands

### Development

```bash
# Dev Server
pnpm dev

# Tests
pnpm test:e2e
pnpm test:e2e:ui

# Linting
pnpm lint --fix
pnpm type-check

# Build
pnpm build
pnpm start  # Local production

# Quality
pnpm quality:check
```

### Git

```bash
# Status
git status
git log --oneline -5

# Branch
git checkout -b feature/description
git push -u origin feature/description

# Commit
git add .
git commit -m "feat(scope): description"
git push

# Sync
git pull origin main
git merge main
```

### Supabase

```bash
# Migrations
supabase db push --linked

# Functions
supabase functions deploy ai-chat

# Check
supabase projects list
supabase functions list
```

---

## 🎓 Learning Resources

### Im Projekt

- `README.md` - Project Overview
- `.github/copilot-instructions.md` - Detaillierte Vorgaben
- `docs/INDEX.md` - Dokumentations-Index

### Online

- [Next.js 16 Docs](https://nextjs.org)
- [Supabase Docs](https://supabase.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Stripe API](https://stripe.com/docs)

---

## 🐛 Debugging-Tipps

### "undefined is not a function"

```bash
# Wahrscheinlich: Falsche Import
# Lösung: grep_search nach korrektem Export
grep_search --query="export.*function" --isRegexp=true
```

### "company_id is null"

```bash
# Wahrscheinlich: Profil nicht mit company verlinkt
# Lösung: Prüfe user_companies table
# oder user hat keine company_id in profiles
```

### "RLS policy violation"

```bash
# Wahrscheinlich: company_id Filter fehlt
# Lösung: Prüfe RLS Policy & Supabase Query
# Lies: docs/DATABASE_SCHEMA.md
```

### Build fails mit "Module not found"

```bash
# Lösung:
pnpm install --frozen-lockfile
pnpm build --verbose
```

### E2E Test schlägt fehl

```bash
# Lösung:
pnpm test:e2e:debug --headed
# Oder UI Mode:
pnpm test:e2e:ui
```

---

## 🚀 Advanced Workflows

### Feature Branch → PR → Merge

```bash
# 1. Feature Branch
git checkout -b feature/booking-filter

# 2. Entwickeln
pnpm dev
# ... implementieren ...

# 3. Validieren
pnpm lint --fix
pnpm type-check
pnpm build
pnpm test:e2e

# 4. Commit
git add .
git commit -m "feat(bookings): Add status filter"

# 5. Push & PR
git push -u origin feature/booking-filter
# → Erstelle PR auf GitHub

# 6. Merge (nach CI/CD grün + Approval)
# → Vercel deployt automatisch

# 7. Cleanup
git checkout main
git pull origin main
git branch -d feature/booking-filter
```

### Hotfix für Production

```bash
# 1. Hotfix Branch von main
git checkout main
git pull origin main
git checkout -b hotfix/critical-bug

# 2. Fix implementieren
# ... code ändern ...

# 3. Validieren
pnpm lint --fix
pnpm type-check
pnpm build

# 4. Commit & Push
git commit -m "fix(critical): Fix production bug"
git push -u origin hotfix/critical-bug

# 5. PR & Merge (expedited)
# → Markiere als "urgent"
# → Merge nach kurzer Review

# 6. Backport zu develop (falls nötig)
git checkout develop
git pull origin develop
git cherry-pick hotfix/critical-bug
git push origin develop
```

---

## 📋 Checklisten

### Code Review Checklist

```
Security:
- [ ] Multi-tenant: company_id filtern überall
- [ ] RLS Policies: Alle Tabellen geschützt
- [ ] Secrets: Keine hardcoded API Keys
- [ ] CORS: Richtig konfiguriert

Performance:
- [ ] Query optimiert (Indexes, Selects)
- [ ] Keine N+1 Queries
- [ ] Caching wo sinnvoll
- [ ] Bundle Size OK

Quality:
- [ ] TypeScript strict
- [ ] ESLint clean
- [ ] Tests geschrieben
- [ ] Docs aktualisiert

Architecture:
- [ ] Dependencies dokumentiert
- [ ] Patterns konsistent
- [ ] Error Handling vollständig
- [ ] Logging aussagekräftig
```

### Pre-Production Checklist

```
Before Merge to main:
- [ ] CI/CD pipeline: GRÜN ✅
- [ ] Security scanning: GRÜN ✅
- [ ] E2E tests: BESTANDEN ✅
- [ ] Code review: APPROVED ✅
- [ ] Dependencies: AKTUALISIERT ✅
- [ ] Dokumentation: AKTUALISIERT ✅
- [ ] RLS Policies: VALIDIERT ✅
- [ ] Secrets: NICHT IM CODE ✅
```

---

## 🆘 Emergency Contacts

Falls etwas nicht funktioniert:

1. **Build Error** → `pnpm install --frozen-lockfile && pnpm build --verbose`
2. **Auth Error** → Prüfe `middleware.ts` & Session Cookie
3. **RLS Error** → Prüfe `docs/DATABASE_SCHEMA.md`
4. **API Error** → Siehe `app/api/**/route.ts` patterns
5. **E2E Test** → `pnpm test:e2e:ui` für debugging

---

## 💡 Pro Tips

1. **Nutze `force-dynamic`** für alle authenticated pages
2. **Filtern nach `company_id`** ist nicht optional
3. **Kommentiere Dependencies** im Code
4. **Teste lokal bevor Push** (lint, build, tests)
5. **Lies die Docs** vor dem Implementieren

---

**✅ Du bist jetzt ready zu entwickeln! Viel Erfolg!**
