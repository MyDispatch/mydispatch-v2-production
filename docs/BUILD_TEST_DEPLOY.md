# MyDispatch - Build, Test & Deployment Prozesse

**Version:** 2.0.1 | **Datum:** 08.12.2025 | **CI/CD:** GitHub Actions + Vercel

---

## 📋 Übersicht

Dokumentiert alle Development-Workflows, Build-Prozesse, Testing-Strategien und Deployment-Pipelines.

---

## 🚀 Development Workflow

### Installation & Setup

```bash
# Repository klonen
git clone https://github.com/MyDispatch/mydispatch-v2-production.git
cd mydispatch-v2-production

# Dependencies installieren (pnpm)
pnpm install

# Umgebungsvariablen erstellen
cp .env.example .env.local

# Development Server starten
pnpm dev

# App öffnen
open http://localhost:3000
```

### Environment-Datei (`.env.local`)

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://ykfufejycdgwonrlbhzn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Stripe
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx

# OpenAI (optional)
OPENAI_API_KEY=sk-proj-xxx

# Hugging Face (optional)
HUGGINGFACE_API_KEY=hf_xxx
```

---

## 🛠️ Build-Prozesse

### Development Build (mit Watch)

```bash
pnpm dev
# - Hot-Reload aktiviert
# - Turbopack Compiler
# - Sourcemaps verfügbar
# - Auf http://localhost:3000
```

### Production Build (Lokal testen)

```bash
pnpm build
pnpm start

# Prüfungen:
# - TypeScript Compilation
# - ESLint-Check
# - Bundle-Size-Analyse
# - Next.js Optimierungen
```

### Build-Artefakte

```
.next/
├── server/        # Node.js Server-Code
├── static/        # Statische Assets
├── cache/         # Build-Cache
└── prerender-manifest.json
```

---

## 🧪 Testing

### Unit & Integration Tests

```bash
# Jest Tests starten
pnpm test

# Mit Coverage
pnpm test:coverage

# Im Watch-Mode
pnpm test:watch
```

### E2E Tests (Playwright)

```bash
# E2E Tests starten
pnpm test:e2e

# Mit UI (Browser sichtbar)
pnpm test:e2e:ui

# Debug-Mode (Step-by-Step)
pnpm test:e2e:debug

# Nur bestimmte Test-Datei
pnpm test:e2e -- e2e/auth.spec.ts
```

### Test-Struktur

```
e2e/
├── auth.spec.ts          # Login, Sign-up, Password Reset
├── bookings.spec.ts      # Auftrag erstellen, bearbeiten, löschen
├── dashboard.spec.ts     # Dashboard-Funktionen
└── team-management.spec.ts # Team-Einladungen, Rollen
```

### Test-Beispiel (Playwright)

```typescript
// e2e/bookings.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Bookings Management', () => {
  test('create new booking', async ({ page }) => {
    // Login
    await page.goto('/auth/login')
    await page.fill('[name="email"]', 'nexify.login@gmail.com')
    await page.fill('[name="password"]', '1def!xO2022!!')
    await page.click('text=Anmelden')

    // Wait for redirect
    await page.waitForURL('/dashboard')

    // Navigate to Bookings
    await page.click('text=Aufträge')
    await page.click('text=Neuer Auftrag')

    // Fill form
    await page.fill('[name="customer_name"]', 'Max Mustermann')
    await page.fill('[name="pickup_address"]', 'Berlin, Hauptbahnhof')
    await page.click('text=Erstellen')

    // Verify
    await expect(page).toContainText('Auftrag erstellt!')
  })
})
```

---

## 🔍 Linting & Code Quality

### ESLint

```bash
# Lint-Check
pnpm lint

# Auto-Fix
pnpm lint --fix

# Spezifische Datei
pnpm lint app/dashboard/page.tsx
```

### TypeScript

```bash
# Type-Check ohne Kompilierung
pnpm type-check

# Mit Build
pnpm build  # Kompiliert auch TypeScript
```

### Format mit Prettier

```bash
# Check Format
pnpm format:check

# Auto-Format
pnpm format
```

### Quality Checks (Custom)

```bash
# Vollständige Quality-Prüfung
pnpm quality:check

# Komponenten-Validierung
pnpm validate:design

# Security-Audit
pnpm validate:security

# Performance-Audit
pnpm validate:performance

# Accessibility-Audit
pnpm validate:accessibility
```

---

## 📦 Dependency Management

### Dependencies aktualisieren

```bash
# Outdated Packages anzeigen
pnpm outdated

# Patch-Versionen updaten
pnpm update

# Spezifisches Package updaten
pnpm update next@latest react@latest

# Major Version updaten (riskant!)
pnpm add next@16 --latest
```

### Lock-File

```bash
# pnpm-lock.yaml ist versionskontrolliert
# Nicht manuell bearbeiten!

# Reinstall basierend auf Lock-File
pnpm install --frozen-lockfile
```

---

## 🚀 Vercel Deployment

### Automatisches Deployment

**Branch:** `main` → Automatischer Deploy zu Production
**Branch:** `develop` → Preview Deployment (optional)

### Deployment-Konfiguration

```javascript
// vercel.json
{
  "buildCommand": "pnpm build",
  "framework": "nextjs",
  "installCommand": "pnpm install --frozen-lockfile",
  "outputDirectory": ".next",
  "env": [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY"
  ]
}
```

### Environment-Variablen in Vercel

```
NEXT_PUBLIC_SUPABASE_URL        ✅ Öffentlich
NEXT_PUBLIC_SUPABASE_ANON_KEY   ✅ Öffentlich
SUPABASE_SERVICE_ROLE_KEY       🔒 Geheim
STRIPE_SECRET_KEY               🔒 Geheim
STRIPE_WEBHOOK_SECRET           🔒 Geheim
OPENAI_API_KEY                  🔒 Geheim
```

### Deploy Logs anschauen

```bash
# Vercel CLI
vercel logs --tail

# Oder in Vercel Dashboard:
# https://vercel.com/myDispatch/mydispatch-v2-production/deployments
```

---

## 🌐 Supabase Deployment

### Edge Functions deployen

```bash
# Deploy spezifische Function
supabase functions deploy ai-chat
supabase functions deploy auth/create-driver
supabase functions deploy team/invite

# Alle Functions deployen
supabase functions deploy

# Mit Secrets
supabase secrets set OPENAI_API_KEY=sk-proj-xxx
```

### Database Migrations

```bash
# Neue Migration erstellen
supabase migration new add_new_table

# Migrations anwenden (Lokal)
supabase db push

# Auf Production (mit Backup!)
supabase db push --linked
```

### Backup & Recovery

```bash
# Aktuelle Backups anschauen
supabase db backups list

# Snapshot machen
supabase db backups create --name backup-vor-migration

# Wiederherstellen (Achtung! Braucht Support-Ticket)
# Kontaktieren Sie Supabase Support
```

---

## 🔄 CI/CD Pipeline (GitHub Actions)

### Workflows

```
.github/workflows/
├── ci-cd.yml           # Build, Lint, Test
├── security.yml        # SAST, Dependencies
└── deploy.yml          # Deploy zu Vercel
```

### CI/CD Flow

```mermaid
graph LR
  A[Git Push] --> B[Lint & Type-Check]
  B --> C[Unit Tests]
  C --> D[Build]
  D --> E{Tests OK?}
  E -->|Yes| F[Deploy Preview]
  E -->|No| G[Fail]
  F --> H[Main Branch?]
  H -->|Yes| I[Deploy Production]
  H -->|No| J[Preview Only]
```

### Trigger-Events

```yaml
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]
```

---

## 🐛 Debugging

### Server-Side Debugging

```typescript
// Logs in Supabase Edge Functions
console.log('Debug message')

// Abrufen mit:
supabase functions logs ai-chat --limit 50
```

### Client-Side Debugging

```typescript
// Browser DevTools
F12 → Console, Network, Application

// Supabase Client Logging
import { createClient } from '@supabase/supabase-js'
const supabase = createClient(url, key, {
  auth: {
    debug: true,  // ← Aktiviert Auth-Logs
  },
})
```

### Monolithic Error Tracking

```typescript
// Error in Sentry/Rollbar (optional)
import * as Sentry from '@sentry/nextjs'

Sentry.captureException(error, {
  contexts: {
    booking: { id, company_id, status },
  },
})
```

---

## 📊 Performance Monitoring

### Next.js Analytics

```typescript
// pages/_app.tsx
import { Analytics } from '@vercel/analytics/react'

export default function App() {
  return (
    <>
      <YourApp />
      <Analytics />
    </>
  )
}
```

### Bundle-Size Analyse

```bash
# Bundle-Größe prüfen
pnpm check:bundle

# Tree-Shaking Audit
pnpm build --analyze
```

---

## 🔐 Security Checks

### Dependency Vulnerabilities

```bash
# Audit mit pnpm
pnpm audit

# Fix
pnpm audit --fix
```

### Secret Scanning

```bash
# Checken ob Secrets in Code
git ls-files | xargs grep -l 'sk_live\|sk_test\|whsec'

# Nutze pre-commit Hook (siehe .git/hooks/pre-commit)
```

### Code Scanning (GitHub)

```
Settings → Code security → Enable CodeQL
```

---

## 📝 Release Management

### Versioning (Semver)

```
vMajor.Minor.Patch
v2.0.1
  2 = Major (Breaking Changes)
  0 = Minor (New Features)
  1 = Patch (Bug Fixes)
```

### Release-Checklist

- [ ] Alle Tests grün
- [ ] Alle Lints bestanden
- [ ] Database Migrations getestet
- [ ] Documentation aktualisiert
- [ ] CHANGELOG.md aktualisiert
- [ ] Git Tag erstellt (`git tag v2.0.1`)
- [ ] Release-Notes geschrieben
- [ ] Vercel Deployment überprüft
- [ ] Smoke Tests durchgeführt

### Changelog Template

```markdown
## v2.0.1 (2025-12-08)

### 🆕 Features

- Fahrer-Schichten Management hinzugefügt

### 🐛 Bug Fixes

- Company-ID Filtering in Bookings API korrigiert

### 📚 Dokumentation

- API Routes dokumentiert

### ⚠️ Breaking Changes

Keine
```

---

## 🚨 Notfall-Procedures

### Rollback nach fehlerhaftem Deploy

```bash
# Vercel CLI
vercel --prod  # Redeployed letzte stabile Version

# Oder manuell zu spezifischem Deployment:
vercel promote <deployment-id>
```

### Datenbank-Rollback

```bash
# Zur letzten Backup
supabase db backups restore <backup-id>  # Braucht Support
```

### Service-Status

```bash
# Supabase Status
https://status.supabase.com

# Vercel Status
https://www.vercel-status.com
```

---

## 📊 Monitoring & Alerting

### Health Checks

```bash
# API Health
curl https://my-dispatch.de/api/health

# Supabase Health
curl https://ykfufejycdgwonrlbhzn.supabase.co/rest/v1/health
```

### Error Logs (Supabase)

```sql
-- In Supabase Studio
SELECT
  timestamp,
  level,
  message
FROM pg_catalog.pg_stat_statements
WHERE query LIKE '%bookings%'
ORDER BY timestamp DESC
LIMIT 100;
```

---

## 📚 Weitere Resources

- [Next.js Deployment](https://nextjs.org/docs/deployment/vercel)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Playwright Testing](https://playwright.dev)
- [GitHub Actions](https://docs.github.com/en/actions)

---

_Letzte Aktualisierung: 08.12.2025_
