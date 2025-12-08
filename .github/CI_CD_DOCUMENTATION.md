# CI/CD Pipeline Dokumentation

> **Repository:** `MyDispatch/mydispatch-v2-production`  
> **Zuletzt aktualisiert:** 8. Dezember 2025

---

## 📋 Übersicht

MyDispatch verwendet eine vollautomatisierte CI/CD-Pipeline mit GitHub Actions und Vercel für Deployment. Die Pipeline umfasst:

| Workflow             | Trigger          | Zweck                       |
| -------------------- | ---------------- | --------------------------- |
| `ci-cd.yml`          | Push/PR          | Build, Test, Deploy         |
| `security.yml`       | Push/PR/Schedule | Sicherheits-Scans           |
| `auto-fix.yml`       | Schedule/Manual  | Automatische Fehlerbehebung |
| `copilot-review.yml` | PR               | AI Code Review              |

---

## 🔄 Workflow: CI/CD Pipeline

**Datei:** `.github/workflows/ci-cd.yml`

### Trigger

```yaml
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]
```

### Jobs

```mermaid
graph LR
    A[lint] --> B[build]
    A --> C[test]
    B --> D[quality]
    B --> E[deploy-preview]
    B --> F[deploy-production]
    C --> F
    F --> G[notify]
```

| Job                 | Beschreibung              | Abhängigkeiten    |
| ------------------- | ------------------------- | ----------------- |
| `lint`              | ESLint + TypeScript Check | -                 |
| `build`             | Next.js Build             | lint              |
| `test`              | Unit Tests                | lint              |
| `security`          | Dependency Audit          | -                 |
| `quality`           | AI Quality Check (nur PR) | build             |
| `deploy-preview`    | Vercel Preview (nur PR)   | build             |
| `deploy-production` | Vercel Prod (nur main)    | build, test       |
| `notify`            | Erfolgs-Benachrichtigung  | deploy-production |

### Umgebungsvariablen

```yaml
env:
  NODE_VERSION: '20'
  PNPM_VERSION: '10'
```

### Erforderliche Secrets

| Secret                          | Verwendung          |
| ------------------------------- | ------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase API URL    |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Anon Key   |
| `HUGGINGFACE_API_KEY`           | AI Quality Check    |
| `VERCEL_TOKEN`                  | Vercel Deployment   |
| `VERCEL_ORG_ID`                 | Vercel Organization |
| `VERCEL_PROJECT_ID`             | Vercel Projekt      |

---

## 🔒 Workflow: Security Scanning

**Datei:** `.github/workflows/security.yml`

### Trigger

```yaml
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 6 * * 1' # Montags 6:00 UTC
```

### Jobs

| Job                | Beschreibung                        | Tool            |
| ------------------ | ----------------------------------- | --------------- |
| `dependency-audit` | Prüft npm-Pakete auf Schwachstellen | pnpm audit      |
| `codeql`           | Statische Code-Analyse              | GitHub CodeQL   |
| `secrets-scan`     | Sucht nach geleakten Secrets        | TruffleHog      |
| `license-check`    | Prüft Lizenz-Compliance             | license-checker |
| `security-summary` | Erstellt Zusammenfassung            | -               |

### Erlaubte Lizenzen

```
MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, 0BSD, CC0-1.0, Unlicense
```

---

## 🤖 Workflow: Auto-Fix

**Datei:** `.github/workflows/auto-fix.yml`

### Trigger

```yaml
on:
  schedule:
    - cron: '0 3 * * *' # Täglich 3:00 UTC
  workflow_dispatch:
    inputs:
      fix_type:
        type: choice
        options: [all, lint, types, dependencies]
```

### Aktionen

1. **ESLint Auto-Fix** - Behebt Lint-Fehler automatisch
2. **Prettier** - Formatiert Code
3. **Dependency Check** - Prüft auf Updates
4. **TypeScript Check** - Sammelt Type-Fehler
5. **Build Test** - Testet den Build
6. **Commit & Push** - Pusht Fixes automatisch
7. **Issue erstellen** - Bei Build-Fehlern

### Wichtig

> ⚠️ Der Auto-Fix Workflow pushed direkt auf `main`.
> Dafür muss `github-actions[bot]` als Bypass Actor im Ruleset sein.

---

## 🧠 Workflow: Copilot Review

**Datei:** `.github/workflows/copilot-review.yml`

### Trigger

```yaml
on:
  pull_request:
    types: [opened, synchronize, reopened]
```

### Funktionen

- Listet alle geänderten `.ts`/`.tsx`/`.js`/`.jsx` Dateien
- Erstellt Job Summary mit Prüfungsergebnissen
- Arbeitet mit GitHub Copilot Ruleset zusammen

---

## 📦 Dependabot

**Datei:** `.github/dependabot.yml`

### Konfiguration

| Paket-Gruppe     | Patterns                              | Update-Intervall |
| ---------------- | ------------------------------------- | ---------------- |
| Next.js          | `next`, `next-*`, `@next/*`           | Wöchentlich      |
| React            | `react`, `react-dom`, `@types/react*` | Wöchentlich      |
| Supabase         | `@supabase/*`                         | Wöchentlich      |
| Dev Dependencies | `eslint*`, `typescript`, `prettier*`  | Wöchentlich      |
| GitHub Actions   | `actions/*`                           | Wöchentlich      |

### Schedule

- **Tag:** Montag
- **Zeit:** 06:00 Uhr (Europe/Berlin)
- **Max PRs:** 5 gleichzeitig

---

## 🚀 Deployment

### Vercel Integration

**Production URL:** https://my-dispatch.de

```yaml
deploy-production:
  if: github.ref == 'refs/heads/main' && github.event_name == 'push'
  environment:
    name: production
    url: https://my-dispatch.de
```

### Preview Deployments

Bei Pull Requests wird automatisch eine Preview-URL erstellt.

---

## 🔧 Lokale Entwicklung

### Befehle

```bash
# Development
pnpm dev

# Lint
pnpm lint
pnpm lint --fix

# Type Check
pnpm type-check

# Build
pnpm build

# Tests
pnpm test
pnpm test:e2e
```

### Repomix (AI Context)

```bash
# Generiere AI-Kontext
npx repomix

# Output: repomix-output.txt (60k tokens)
```

---

## 📊 Status Checks

Diese Checks müssen für einen Merge auf `main` bestehen:

| Check                         | Workflow     | Erforderlich    |
| ----------------------------- | ------------ | --------------- |
| `ci-cd / Lint & Type Check`   | ci-cd.yml    | ✅ Ja           |
| `ci-cd / Build Application`   | ci-cd.yml    | ✅ Ja           |
| `ci-cd / Run Tests`           | ci-cd.yml    | ✅ Ja           |
| `security / Dependency Audit` | security.yml | ⚠️ Empfohlen    |
| `security / CodeQL Analysis`  | security.yml | ✅ Ja (Ruleset) |

---

## 🛡️ Branch Protection

Siehe [SECURITY_CONFIGURATION.md](./SECURITY_CONFIGURATION.md) für vollständige Ruleset-Dokumentation.

### Aktive Regeln

- ✅ Pull Requests erforderlich
- ✅ Copilot Code Review
- ✅ CodeQL Scanning
- ✅ Signierte Commits
- ✅ Lineare Historie
- ✅ Kein Force Push
- ✅ Kein Branch löschen

---

## 🚨 Fehlerbehebung

### Build schlägt fehl

```bash
# Lokal testen
pnpm build

# TypeScript-Fehler prüfen
pnpm type-check

# Cache löschen
rm -rf .next node_modules
pnpm install
```

### Workflow läuft nicht

1. Prüfe ob Secrets konfiguriert sind: Settings → Secrets and variables → Actions
2. Prüfe ob Workflow aktiviert ist: Actions → Workflow → Enable
3. Prüfe Syntax: `act --list` (lokales Testen)

### Vercel Deploy fehlgeschlagen

1. Prüfe Vercel Dashboard: https://vercel.com/mydispatchs-projects
2. Prüfe Environment Variables in Vercel
3. Prüfe Build Logs

---

## 📁 Dateistruktur

```
.github/
├── workflows/
│   ├── ci-cd.yml           # Haupt-Pipeline
│   ├── security.yml        # Sicherheits-Scans
│   ├── auto-fix.yml        # Automatische Fixes
│   └── copilot-review.yml  # AI Code Review
├── ISSUE_TEMPLATE/         # Issue-Vorlagen
├── dependabot.yml          # Dependency Updates
├── CODEOWNERS              # Code-Verantwortliche
├── copilot-instructions.md # Copilot-Kontext
├── SECRETS_SETUP.md        # Secrets-Anleitung
├── SECURITY_CONFIGURATION.md # Ruleset-Doku
└── CI_CD_DOCUMENTATION.md  # Diese Datei
```

---

## 🔗 Weiterführende Links

- [GitHub Actions Dokumentation](https://docs.github.com/en/actions)
- [Vercel CLI](https://vercel.com/docs/cli)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
