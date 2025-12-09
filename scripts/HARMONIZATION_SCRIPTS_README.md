# 🔧 Harmonisierungs-Scripts - README

**Version:** 1.0.0 | **Erstellt:** 09.12.2025 | **Status:** Production Ready ✅

---

## 📋 Übersicht

Dieses Verzeichnis enthält zwei Scripts zur automatischen Systemharmonisierung:

1. **`harmonize-system.mjs`** - Vollständiges Node.js Script (Cross-Platform)
2. **`harmonize-system.ps1`** - PowerShell Script für Windows (Schnell)

Beide Scripts prüfen das System gegen den SOLL-Zustand und erstellen Reports.

---

## 🚀 Quick Start

### Option A: Node.js Script (Empfohlen)

```bash
# Vollständiger Check mit Report
node scripts/harmonize-system.mjs

# Review generierter Report
cat HARMONIZATION_REPORT.json
```

**Output:**

- Console: Colored progress & results
- File: `HARMONIZATION_REPORT.json` (detailed)

**Dauer:** ~30-60 Sekunden

### Option B: PowerShell Script (Windows)

```powershell
# Quick Check
powershell scripts/harmonize-system.ps1
```

**Output:**

- Console only: Colored results
- No file output

**Dauer:** ~10-20 Sekunden

---

## 📊 Was wird geprüft?

### harmonize-system.mjs (Full Check)

#### Phase 1: IST-Zustand Analyse

```yaml
TypeScript Check:
  - Führt: npx tsc --noEmit
  - Prüft: Compilation errors
  - Ziel: 0 Fehler

ESLint Check:
  - Führt: npm run lint
  - Prüft: Code quality issues
  - Ziel: <20 Warnungen (PHASE_7 approved)

Multi-Tenant Pattern Check:
  - Prüft: API routes (shifts, quotes, settings, team/invite)
  - Validiert: company_id aus profile (NOT user input)
  - Validiert: .eq('company_id', ...) Filter vorhanden
  - Ziel: 0 Violations

Health Check Endpoints:
  - Prüft: app/api/health/route.ts
  - Prüft: app/health/route.ts
  - Prüft: lib/health/check.ts
  - Ziel: Alle 3 vorhanden

Environment Variables:
  - Prüft: .env.local existence
  - Validiert: NEXT_PUBLIC_SUPABASE_URL
  - Validiert: NEXT_PUBLIC_SUPABASE_ANON_KEY
  - Validiert: SUPABASE_SERVICE_ROLE_KEY
  - Validiert: STRIPE_SECRET_KEY
  - Validiert: STRIPE_WEBHOOK_SECRET
  - Ziel: Alle vorhanden & nicht leer

Security Middleware:
  - Prüft: middleware.ts
  - Validiert: Master Account Bypass (nexify.login@gmail.com)
  - Validiert: Subscription Status Check
  - Validiert: Security Headers (X-Frame-Options, etc.)
  - Ziel: Alle Checks bestehen
```

#### Phase 2: SOLL-Zustand Definition

```yaml
Definiert Expected Values:
  - TypeScript: 0 errors
  - ESLint: <20 warnings
  - Multi-Tenant: 0 violations
  - Health Checks: 3 endpoints
  - Environment: 0 missing vars
  - Security: 0 issues
```

#### Phase 3: Delta-Analyse

```yaml
Vergleicht IST vs. SOLL:
  - Identifiziert Deltas
  - Klassifiziert Severity:
    • critical: MUST fix (blocking)
    • high: Should fix (important)
    • medium: Could fix (nice-to-have)
    • low: Optional (future)
```

#### Phase 4: Automatische Fixes

```yaml
Auto-Fix Attempts:
  - ESLint: Versucht --fix für auto-fixable issues
  - Andere: Manuell (gibt Empfehlungen)
```

#### Phase 5: Validierung

```yaml
Final Validation:
  - TypeScript: PASS wenn 0 errors
  - Multi-Tenant: PASS wenn 0 violations
  - Security: PASS wenn 0 issues
  - ESLint: WARNING wenn >20 (nicht blocking)
```

#### Phase 6: Report Generation

```yaml
Erstellt Report:
  - File: HARMONIZATION_REPORT.json
  - Enthält:
    • timestamp
    • istZustand (all checks)
    • sollZustand (expected)
    • deltas (differences)
    • fixesApplied (count)
    • validationPassed (boolean)
    • overallStatus (PASS/FAIL)
    • compliance (per category %)
    • overallCompliance (total %)
```

### harmonize-system.ps1 (Quick Check)

#### Phasen:

```yaml
[1/6] Arbeitsverzeichnis:
  - Prüft: package.json vorhanden
  - Ziel: Im Root-Directory

[2/6] Node.js Installation:
  - Prüft: node --version
  - Ziel: Node.js installiert

[3/6] Dependencies:
  - Prüft: node_modules/ existiert
  - Falls fehlt: npm install
  - Ziel: Dependencies installiert

[4/6] Multi-Tenant Security:
  - Prüft: API routes (shifts, quotes, settings)
  - Validiert: company_id im Code vorhanden
  - Ziel: Alle Patterns korrekt

[5/6] Environment Variables:
  - Prüft: .env.local existiert
  - Validiert: SUPABASE_URL, ANON_KEY, STRIPE_KEY
  - Ziel: Alle vorhanden

[6/6] Health Check Endpoints:
  - Prüft: api/health, /health, lib/health/check.ts
  - Ziel: Alle vorhanden
```

---

## 📖 Verwendung

### Wann laufen lassen?

#### 1. Vor jedem Deployment (Empfohlen)

```bash
# Full Check
node scripts/harmonize-system.mjs

# Bei PASS → Deploy
vercel deploy --prod
```

#### 2. Nach Code-Änderungen (Best Practice)

```bash
# Nach Features/Fixes
node scripts/harmonize-system.mjs

# Stelle sicher Compliance ist noch 95%+
```

#### 3. Weekly Check (Gute Praxis)

```bash
# Monday Morning Check
node scripts/harmonize-system.mjs

# Review Trends über Zeit
```

#### 4. Quick Sanity Check (Windows)

```powershell
# Vor Standup Meeting
powershell scripts/harmonize-system.ps1

# Schnell Status prüfen
```

### Wo laufen lassen?

#### Lokal (Developer Machine)

```bash
cd /path/to/MyDispatch_Fresh_Clone_20251208_212917
node scripts/harmonize-system.mjs
```

#### CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/harmonize.yml
name: System Harmonization Check

on: [push, pull_request]

jobs:
  harmonize:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: node scripts/harmonize-system.mjs
      - uses: actions/upload-artifact@v3
        with:
          name: harmonization-report
          path: HARMONIZATION_REPORT.json
```

#### Pre-Commit Hook (Git)

```bash
# .git/hooks/pre-commit
#!/bin/bash
node scripts/harmonize-system.mjs
if [ $? -ne 0 ]; then
  echo "Harmonization check failed! Fix issues before commit."
  exit 1
fi
```

---

## 📊 Output Interpretation

### harmonize-system.mjs Output

#### Console Output Format:

```
=============================================================
PHASE 1: IST-ZUSTAND ANALYSE
=============================================================

ℹ️  Prüfe TypeScript Compilation...
✅ TypeScript: Keine Fehler

ℹ️  Prüfe ESLint...
⚠️  ESLint: 15 Warnungen (akzeptabel wenn <20)

ℹ️  Prüfe Multi-Tenant Patterns...
✅ Multi-Tenant: Alle Patterns korrekt

[... weitere Phasen ...]

=============================================================
HARMONISIERUNG ABGESCHLOSSEN
=============================================================

Status: PASS
Compliance: 95%
Fixes Applied: 1

Compliance Details:
  typescript: 100%
  eslint: 100%
  multiTenant: 100%
  healthChecks: 100%
  environment: 100%
  security: 100%

✨ System ist im SOLL-Zustand! Production Ready. ✨
```

#### JSON Report Format:

```json
{
  "timestamp": "2025-12-09T01:28:33.000Z",
  "istZustand": {
    "typescript": { "status": "ok", "errors": 0 },
    "eslint": { "status": "ok", "errors": 15 },
    "multiTenant": { "status": "ok", "violations": [] },
    "healthChecks": { "status": "ok", "endpoints": [...] },
    "environment": { "status": "ok", "missing": [] },
    "security": { "status": "ok", "issues": [] }
  },
  "sollZustand": {
    "typescript": { "errors": 0 },
    "eslint": { "errors": "<20" },
    "multiTenant": { "violations": 0 },
    "healthChecks": { "endpoints": 3 },
    "environment": { "missing": 0 },
    "security": { "issues": 0 }
  },
  "deltas": [],
  "fixesApplied": 1,
  "validationPassed": true,
  "overallStatus": "PASS",
  "compliance": {
    "typescript": 100,
    "eslint": 100,
    "multiTenant": 100,
    "healthChecks": 100,
    "environment": 100,
    "security": 100
  },
  "overallCompliance": 95
}
```

### harmonize-system.ps1 Output

```
========================================
MyDispatch - System Harmonisierung
========================================

[1/6] Prüfe Arbeitsverzeichnis...
✅ Arbeitsverzeichnis korrekt

[2/6] Prüfe Node.js Installation...
✅ Node.js: v20.10.0

[3/6] Prüfe Dependencies...
✅ node_modules vorhanden

[4/6] Prüfe Multi-Tenant Security...
  ✅ app\api\shifts\route.ts - company_id Filter vorhanden
  ✅ app\api\quotes\route.ts - company_id Filter vorhanden
  ✅ app\api\settings\route.ts - company_id Filter vorhanden
✅ Multi-Tenant Security: Alle Patterns korrekt

[5/6] Prüfe Environment Variables...
  ✅ NEXT_PUBLIC_SUPABASE_URL vorhanden
  ✅ NEXT_PUBLIC_SUPABASE_ANON_KEY vorhanden
  ✅ STRIPE_SECRET_KEY vorhanden
✅ Environment: Alle kritischen Variablen vorhanden

[6/6] Prüfe Health Check Endpoints...
  ✅ app\api\health\route.ts existiert
  ✅ app\health\route.ts existiert
  ✅ lib\health\check.ts existiert
✅ Health Checks: Alle Endpoints vorhanden

========================================
HARMONISIERUNG ABGESCHLOSSEN
========================================
✅ System ist im SOLL-Zustand!
✨ Production Ready! ✨
```

---

## 🔧 Troubleshooting

### Problem: "PowerShell 6+ not available"

```
Ursache: harmonize-system.mjs versucht pwsh zu verwenden
Lösung: Nutze standard Windows PowerShell stattdessen
Command: powershell scripts/harmonize-system.ps1
```

### Problem: "TypeScript errors found"

```
Ursache: Code hat Type-Fehler
Lösung:
  1. Review Fehler im Output
  2. Fixe Type-Issues im Code
  3. Run wieder: node scripts/harmonize-system.mjs
```

### Problem: "Multi-Tenant violations found"

```
Ursache: API Route ohne company_id Filter
Lösung:
  1. Check welche Route im Output genannt
  2. Füge hinzu:
     const { data: profile } = await supabase
       .from('profiles')
       .select('company_id')
       .eq('id', user.id)
       .single()

     // Use profile.company_id für Queries!
  3. Run wieder: node scripts/harmonize-system.mjs
```

### Problem: "Environment variables missing"

```
Ursache: .env.local unvollständig
Lösung:
  1. Check welche Variable fehlt (im Output)
  2. Kopiere von .env.example
  3. Fülle mit echten Werten
  4. Run wieder: node scripts/harmonize-system.mjs
```

### Problem: "Script fails with permission denied"

```
Ursache: Keine Execute-Berechtigung
Lösung:
  # Linux/Mac
  chmod +x scripts/harmonize-system.mjs

  # Windows PowerShell
  Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

---

## 🎯 Best Practices

### 1. Run vor jedem Deployment

```bash
node scripts/harmonize-system.mjs && vercel deploy --prod
```

### 2. Add zu CI/CD Pipeline

```yaml
# Automated checks auf jedem PR
- run: node scripts/harmonize-system.mjs
```

### 3. Monitor Compliance Trend

```bash
# Save Reports mit Timestamp
node scripts/harmonize-system.mjs
cp HARMONIZATION_REPORT.json "reports/harmonization-$(date +%Y%m%d).json"
```

### 4. Team Agreement

```
Regel: Compliance muss immer >90% sein
Bei <90% → Fix vor merge
```

---

## 📚 Weitere Informationen

Siehe:

- `FINALE_HARMONISIERUNG_SUMMARY.md` - Executive Summary
- `SYSTEM_IST_SOLL_ANALYSIS.md` - Technische Details
- `HARMONIZATION_INDEX.md` - Alle Dokumente
- `.github/copilot-instructions.md` - Architektur-Patterns

---

**Version:** 1.0.0
**Maintainer:** Development Team
**Last Updated:** 09.12.2025

_Für Fragen siehe QUICKSTART_NACH_HARMONISIERUNG.md_
