# 🔄 GitHub Actions & CI/CD - Workflow Dokumentation

**Version:** 1.0.0 | **Datum:** 08.12.2025 | **Status:** ✅ AKTIV

---

## 📊 Workflow-Übersicht

| Workflow              | Trigger                 | Dauer    | Kritisch    | Status      |
| --------------------- | ----------------------- | -------- | ----------- | ----------- |
| **CI/CD Pipeline**    | Push (main/develop), PR | ~5-8 min | ✅ JA       | 🟢 AKTIV    |
| **Security Scanning** | Push (main), PR, Weekly | ~3-5 min | ✅ JA       | 🟢 AKTIV    |
| **Auto-Fix**          | Push (main)             | ~2-3 min | ⚠️ FALLBACK | 🟡 OPTIONAL |
| **Copilot Review**    | PR                      | ~1-2 min | ❌ NEIN     | 🟢 AKTIV    |

---

## 🔨 CI/CD Pipeline Workflow

### Trigger

```yaml
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]
```

### Jobs

#### 1. **Lint & Type Check** (parallel)

```bash
✅ ESLint Check (TypeScript/React)
✅ TypeScript Type-Check (strict mode)
```

- Status: `continue-on-error: true` (nicht blocking)
- Abhängigkeit: Keine
- Dauer: ~2 min

#### 2. **Build Application** (sequenziell nach Lint)

```bash
✅ pnpm install --frozen-lockfile
✅ pnpm build
✅ Upload .next artifacts
```

- Status: **BLOCKING** (muss erfolgreich sein!)
- Umgebungsvariablen:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `HUGGINGFACE_API_KEY`
- Dauer: ~5-6 min

### Success Kriterien

✅ Build erfolgreich
✅ Keine kritischen ESLint-Fehler
✅ TypeScript kompiliert

### Failure Actions

- ❌ Build fehlgeschlagen → **STOP** (PR blockiert)
- ⚠️ Linting-Fehler → **WARNING** (für Info, nicht blocking)

---

## 🔒 Security Scanning Workflow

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

#### 1. **Dependency Audit**

```bash
✅ pnpm audit --audit-level=high
✅ Check critical vulnerabilities
✅ Fail on kritischen Fehlern
```

- Status: `continue-on-error: true` für High
- Failure bei **CRITICAL**
- Dauer: ~1-2 min

#### 2. **SAST Scanning** (CodeQL)

```bash
✅ CodeQL analyze (JavaScript/TypeScript)
✅ Auto-upload zu Security Tab
```

- Automatische Integration mit GitHub Security
- Dauer: ~3-4 min

#### 3. **Secrets Scanning**

```bash
✅ Leak detection für API Keys
✅ Integration mit GitHub native
```

### Sicherheits-Kriterien

✅ Keine kritischen Vulnerabilities
✅ Keine geleakten Secrets
✅ Code-Quality Checks bestanden

---

## 🔧 Auto-Fix Workflow

### Trigger

```yaml
on:
  push:
    branches: [main]
```

### Jobs

#### 1. **Auto Linting**

```bash
✅ pnpm lint --fix
✅ Auto-commit bei Änderungen
```

#### 2. **Dependency Updates**

```bash
✅ Prüfe auf Updates
✅ Auto-commit & PR erstellen
```

**Status:** Optional (Fallback nur)

---

## 👥 Copilot Review Workflow

### Trigger

```yaml
on:
  pull_request:
    types: [opened, synchronize, reopened]
```

### Jobs

#### 1. **Code Review**

```
✅ Liest PR-Diff
✅ Kommentiert potenzielle Probleme
✅ Achtet auf Sicherheit & Patterns
```

**Status:** Informativ, nicht blocking

---

## 📈 Status & Monitoring

### Status Badge (README.md)

```markdown
[![CI/CD](https://img.shields.io/github/actions/workflow/status/MyDispatch/mydispatch-v2-production/ci-cd.yml?style=for-the-badge&logo=github-actions&label=CI/CD)](https://github.com/MyDispatch/mydispatch-v2-production/actions)
```

### Dashboard

**Link:** https://github.com/MyDispatch/mydispatch-v2-production/actions

### Recent Runs (letzte 10)

```bash
gh run list --workflow=ci-cd.yml --limit=10
gh run list --workflow=security.yml --limit=10
```

---

## 🚀 Deployment Pipeline

### Nach erfolgreichem Merge zu `main`:

1. **CI/CD Pipeline** ✅

   - Build erfolgreich
   - Security checks bestanden

2. **Vercel Auto-Deploy**

   - Automatische Production Deployment
   - Custom domains aktiviert

3. **Supabase Migrations** (falls nötig)

   ```bash
   supabase db push --linked
   ```

4. **Edge Functions** (falls geändert)
   ```bash
   supabase functions deploy ai-chat
   ```

---

## 🐛 Fehlerbehandlung

### Build-Fehler → Auto-Rollback

```
1. Fehler erkannt
2. PR kommentar mit Fehlerdetails
3. PR blockiert
4. Developer muss Fehler fixen
```

### Security-Fehler → Benachrichtigung

```
1. Vulnerability gefunden
2. GitHub Security Alert
3. Auto-assignment zu maintainers
4. PR kann gemacht werden (nach fix)
```

---

## 📋 Pre-Commit Checklist

**Lokal vor `git push`:**

```bash
# 1. Lint
pnpm lint --fix

# 2. Type-Check
pnpm type-check

# 3. Build
pnpm build

# 4. Tests (optional)
pnpm test:e2e --headed

# 5. Commit
git add .
git commit -m "feat(): Your message"

# 6. Push
git push origin your-branch
```

---

## 🔑 Secrets Management

### Required GitHub Secrets

| Secret                          | Zweck          | Rotation     |
| ------------------------------- | -------------- | ------------ |
| `NEXT_PUBLIC_SUPABASE_URL`      | Public URL     | Nie (Public) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Key     | Nie (Public) |
| `HUGGINGFACE_API_KEY`           | AI-Integration | 30 Tage      |
| `STRIPE_SECRET_KEY`             | Billing        | 90 Tage      |
| `OPENAI_API_KEY`                | KI-Chat        | 30 Tage      |

**Verwaltung:** https://github.com/MyDispatch/mydispatch-v2-production/settings/secrets/actions

---

## 📞 Support & Debugging

### Workflow Debug-Modus

```bash
# Enable runner debugging
gh run create --workflow=ci-cd.yml --ref=develop --debug
```

### Logs Abrufen

```bash
# Letzte CI-Run Logs
gh run view --log

# Spezifisches Workflow
gh run view RUN_ID --log
```

### Lokales Simulieren (Act)

```bash
# Lokale Workflow-Simulation
act -j build

# Mit Secrets
act -j build --secret NEXT_PUBLIC_SUPABASE_URL=...
```

---

## 🎯 Nächste Optimierungen

- [ ] Matrix Builds (Node 18, 20)
- [ ] Performance-Benchmarking
- [ ] Automated Dependency Updates (Dependabot)
- [ ] Lighthouse CI für Performance
- [ ] OWASP Security Scanning

---

_Letzte Aktualisierung: 08.12.2025_
