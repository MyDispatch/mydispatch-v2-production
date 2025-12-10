# ✅ ACTIONABLE FIX-CHECKLISTE - SOFORTMASSNAHMEN

**Status:** 🚨 CRITICAL | **Geschätzte Dauer:** 45 Minuten | **Datum:** 10.12.2025

---

## 📋 PRE-FIX CHECKLIST

- [ ] **1.1** Backup erstellen: `cp .env.local .env.local.backup-20251210`
- [ ] **1.2** Git-Status prüfen: `git status`
- [ ] **1.3** Ungesicherte Änderungen committen: `git add . && git commit -m "wip: before critical fixes"`
- [ ] **1.4** Supabase Dashboards öffnen:
  - [ ] MyDispatch: https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn
  - [ ] Master IQ: https://supabase.com/dashboard/project/twkdrljfjkbypyhdnhyw

---

## 🔧 FIX #1: JWT TOKEN MISMATCH (5 MIN)

### Schritt 1: Richtige Keys kopieren

```bash
# Gehe zu: https://supabase.com/dashboard/project/twkdrljfjkbypyhdnhyw/settings/api
# Kopiere diese DREI Werte:

1. Project URL: https://twkdrljfjkbypyhdnhyw.supabase.co
2. Anon public key (startet mit eyJ...): [KOPIEREN]
3. Service role secret (startet mit eyJ...): [KOPIEREN]
```

### Schritt 2: .env.local aktualisieren

**Öffne:** `.env.local` in VS Code

**Finde diese Zeilen:**

```env
# Zeile ~125-130
NEXIFYAI_MASTER_SUPABASE_URL=https://twkdrljfjkbypyhdnhyw.supabase.co
NEXIFYAI_MASTER_SUPABASE_ANON_KEY=eyJ...ykfufejycdgwonrlbhzn...
NEXIFYAI_MASTER_SUPABASE_SERVICE_KEY=eyJ...ykfufejycdgwonrlbhzn...
```

**Ersetze mit ECHTEN Keys:**

```env
# Von Supabase Dashboard twkdrljfjkbypyhdnhyw kopiert:
NEXIFYAI_MASTER_SUPABASE_URL=https://twkdrljfjkbypyhdnhyw.supabase.co
NEXIFYAI_MASTER_SUPABASE_ANON_KEY=[PASTE aus Dashboard]
NEXIFYAI_MASTER_SUPABASE_SERVICE_KEY=[PASTE aus Dashboard]
```

### Schritt 3: Verifikation

```bash
# Terminal öffnen

# A) Prüfe: Keine alten MyDispatch-Keys mehr
grep -n "ykfufejycdgwonrlbhzn" .env.local

# Erwartet: NUR diese Zeile
# NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...ykfufejycdgwonrlbhzn...

# B) Prüfe: Master Keys haben neue Ref
grep -n "twkdrljfjkbypyhdnhyw" .env.local

# Erwartet: 3 Zeilen (URL + 2 Keys)
# NEXIFYAI_MASTER_SUPABASE_URL=...twkdrljfjkbypyhdnhyw...
# NEXIFYAI_MASTER_SUPABASE_ANON_KEY=eyJ...twkdrljfjkbypyhdnhyw...
# NEXIFYAI_MASTER_SUPABASE_SERVICE_KEY=eyJ...twkdrljfjkbypyhdnhyw...
```

- [ ] **1.5** JWT Keys aktualisiert
- [ ] **1.6** Verifikation erfolgreich (`grep` zeigt richtige refs)

---

## 🔧 FIX #2: HUGGINGFACE API KEY (10 MIN)

### Schritt 1: HuggingFace Token erstellen

```bash
# Gehe zu: https://huggingface.co/settings/tokens
# oder registriere: https://huggingface.co/join

# Click "New token" → "User (read)"
# Kopiere generierten Token (Format: hf_xxxxx...)
```

### Schritt 2: .env.local aktualisieren

**Finde:**

```env
HUGGINGFACE_API_KEY=hf_placeholder_not_configured_yet
```

**Ersetze mit echtem Token:**

```env
HUGGINGFACE_API_KEY=hf_[TOKEN_KOPIERT_VON_HUGGINGFACE]
```

### Schritt 3: Verifikation

```bash
# Prüfe: Token ist NICHT mehr "placeholder"
grep "HUGGINGFACE_API_KEY=" .env.local

# Erwartet: hf_xxxxx... (nicht "placeholder")
```

- [ ] **2.1** HuggingFace Token erstellt
- [ ] **2.2** .env.local aktualisiert
- [ ] **2.3** Verifikation erfolgreich

---

## 🔧 FIX #3: MASTER SCHEMA DEPLOYMENT (15 MIN)

### Schritt 1: Migration validieren

```bash
# Terminal öffnen und prüfe:
ls -la supabase/migrations/ | grep 040

# Erwartet:
# 040_nexifyai_master_schema.sql
```

- [ ] **3.1** Migration 040 existiert

### Schritt 2: Mit Master IQ verbinden

```bash
# Öffne Terminal und führe aus:
# (Stelle sicher: .env.local ist aktualisiert mit neuen Master Keys!)

# A) Setze Projekt-ID für CLI
export SUPABASE_PROJECT_ID=twkdrljfjkbypyhdnhyw

# B) Setze Datenbank-Passwort (von Supabase Dashboard → Settings → Database)
# oder nutze Service-Role-Key (besser!)
export SUPABASE_DB_PASSWORD=[VON_DASHBOARD_SUPABASE_POSTGRES_PASSWORD]
```

- [ ] **3.2** Umgebungsvariablen gesetzt

### Schritt 3: Migration deployen

```bash
# Deploye Master Schema (einmalig!)
supabase db push supabase/migrations/040_nexifyai_master_schema.sql --linked

# Erwartet Output:
# Pushing master schema migrations...
# Successfully applied migration 040_nexifyai_master_schema.sql
```

**Falls Fehler:** Siehe Troubleshooting weiter unten

- [ ] **3.3** Migration erfolgreich deployed

### Schritt 4: Verifizieren

```bash
# Prüfe: Tabellen wurden erstellt
supabase db list

# Erwartet: master_agents, master_tasks, master_metrics
```

- [ ] **3.4** Tabellen sichtbar im Dashboard

---

## 🚀 POST-FIX CHECKLIST

### A) Code Testing

```bash
# Terminal:

# 1. Dev Server starten
pnpm dev

# 2. Warte auf: ▲ Ready in X.Xs
```

- [ ] **4.1** Dev Server startet ohne Fehler

### B) Master IQ Connection Test

**In Browser öffnen:**

```
http://localhost:3000/api/health
```

**Erwartet Response:**

```json
{
  "status": "healthy",
  "database": "healthy",
  "environment": "healthy",
  "stripe": "healthy"
}
```

- [ ] **4.2** /api/health returniert Status 200

### C) Master Agent Registry Test

**Terminal:**

```bash
# Testskript ausführen
npm run test:master-iq

# oder manuell:
curl -X GET http://localhost:3000/api/ai/nexifyai/health \
  -H "Content-Type: application/json"

# Erwartet:
# { "status": "ready", "agents": 8, "orchestrator": "initialized" }
```

- [ ] **4.3** Master IQ health check erfolgreich

### D) AI Router Test

**Terminal:**

```bash
# Test Google AI Provider
npm run test:ai-router

# Erwartet: Google AI, HuggingFace, OpenAI alle erreichbar
```

- [ ] **4.4** AI Router findet alle Provider

### E) Snyk Security Scan

```bash
# Terminal:
pnpm snyk:code

# Erwartet: Keine neuen Vulnabilities in .env.local Bereich
```

- [ ] **4.5** Snyk Scan erfolgreich

---

## 💾 GIT COMMIT

```bash
# Terminal:

# 1. Alles staged (ausser .env.local!)
git add -A
git add \!.env.local

# 2. Commit mit Nachricht:
git commit -m "fix(config): correct Master IQ JWT tokens and deploy schema

- Replace Master IQ anon key with correct project reference (twkdrljfjkbypyhdnhyw)
- Replace Master IQ service key with correct project reference
- Add HuggingFace API key (end placeholder)
- Deploy master schema migration 040 to Master IQ project
- Verify Master orchestrator and Agent Registry initialization

CRITICAL FIXES:
- Fix JWT token mismatch preventing Master IQ connection
- Fix HuggingFace API key placeholder in AI Router fallback
- Deploy master schema for agent orchestration

Fixes issues in KRITISCHE_BEFUNDE_NEXIFYAI.md"

# 3. Push zu main:
git push origin main

# 4. GitHub Actions prüfen:
# Gehe zu: https://github.com/nexify-iq/MyDispatch/actions
# Warte auf: ✅ All checks passed
```

- [ ] **5.1** Changes committed
- [ ] **5.2** Git push erfolgreich
- [ ] **5.3** GitHub Actions grün

---

## 🔍 TROUBLESHOOTING

### Problem 1: "relation 'master_agents' does not exist"

**Ursache:** Master Schema nicht deployed oder falsche Keys

**Lösung:**

```bash
# A) Prüfe Keys sind korrekt:
echo $NEXIFYAI_MASTER_SUPABASE_ANON_KEY | grep twkdrljfjkbypyhdnhyw

# B) Redeploy Migration:
supabase db push supabase/migrations/040_nexifyai_master_schema.sql --linked --force

# C) Verifiziere in Dashboard:
# https://supabase.com/dashboard/project/twkdrljfjkbypyhdnhyw/editor
# Suche nach: master_agents Tabelle
```

### Problem 2: "401 Unauthorized: Invalid API Key"

**Ursache:** HuggingFace Token ist noch "placeholder"

**Lösung:**

```bash
# A) Prüfe .env.local:
grep "HUGGINGFACE_API_KEY" .env.local

# B) Wenn "hf_placeholder": Echten Token einfügen
# C) Dev Server neu starten: Ctrl+C → pnpm dev
```

### Problem 3: "Token does not match project"

**Ursache:** JWT Tokens gehören zu falschen Projekten gemischt

**Lösung:**

```bash
# Dekodiere JWT und prüfe:
echo "NEXIFYAI_MASTER_SUPABASE_ANON_KEY=" | base64 -d | jq .

# Erwartete Ausgabe:
# "iss": "https://twkdrljfjkbypyhdnhyw.supabase.co"
# "ref": "twkdrljfjkbypyhdnhyw"

# Falls nicht: Neue Keys von Dashboard holen!
```

### Problem 4: "SUPABASE_DB_PASSWORD not set"

**Lösung:**

```bash
# Von Supabase Dashboard:
# 1. Gehe zu: https://supabase.com/dashboard/project/twkdrljfjkbypyhdnhyw/settings/database
# 2. Kopiere: SUPABASE_POSTGRES_PASSWORD
# 3. Setze: export SUPABASE_DB_PASSWORD=[COPIED_PASSWORD]
# 4. Redeploy migration
```

---

## ✅ COMPLETION CHECKLIST

**PRE-FIX:**

- [ ] Backup erstellt
- [ ] Git sauber

**FIX #1 (JWT Keys):**

- [ ] Keys von Master IQ Supabase kopiert
- [ ] .env.local aktualisiert
- [ ] Verifikation: keine ykfufejycdgwonrlbhzn in Master Keys

**FIX #2 (HuggingFace):**

- [ ] HuggingFace Token erstellt
- [ ] .env.local aktualisiert
- [ ] Token ist NICHT "placeholder"

**FIX #3 (Master Schema):**

- [ ] Migration 040 existiert
- [ ] Mit Master IQ Projekt verbunden
- [ ] Migration deployed
- [ ] Tabellen sichtbar

**POST-FIX:**

- [ ] Dev Server lädt
- [ ] /api/health grün
- [ ] Master IQ health check erfolgreich
- [ ] AI Router findet alle Provider
- [ ] Snyk grün

**GIT:**

- [ ] Committed
- [ ] Pushed
- [ ] GitHub Actions grün

---

## 📊 PROGRESS TRACKING

```
[00:00] Start
[00:05] ✅ JWT Keys aktualisiert
[00:15] ✅ HuggingFace Token hinzugefügt
[00:30] ✅ Master Schema deployed
[00:40] ✅ Tests erfolgreich
[00:45] ✅ Committed & Pushed
```

---

**Geschätzte Gesamtdauer:** 45 Minuten | **Schwierigkeit:** Niedrig | **Abhängigkeiten:** Supabase Dashboard Zugriff
