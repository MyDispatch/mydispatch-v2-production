# Deployment Checklist & Guide

**Projekt**: MyDispatch v2 Production
**Domain**: my-dispatch.de
**Status**: 🟢 BEREIT FÜR DEPLOYMENT

---

## 📋 Pre-Deployment Checklist

### ✅ Code Quality (ERLEDIGT)

- [x] ESLint läuft ohne Fehler
- [x] TypeScript kompiliert erfolgreich
- [x] Build erfolgreich (46s mit Turbopack)
- [x] Unused Variables entfernt
- [x] Force-dynamic auf allen Auth-Pages

### ✅ CI/CD Pipeline (ERLEDIGT)

- [x] GitHub Workflows erstellt
- [x] Auto-Fix Workflow konfiguriert
- [x] PR Review Workflow aktiv
- [x] Production Deploy Workflow bereit
- [x] Quality Gate Workflow konfiguriert

### ✅ Scripts (ERLEDIGT)

- [x] `pre-commit.js` - Qualitätsprüfung vor Commit
- [x] `deploy-check.js` - Deployment-Bereitschaftsprüfung
- [x] `batch-fixes.js` - Automatische Korrekturen
- [x] `validate-codebase.js` - Umfassende Validierung

### ⚠️ MANUELL ERFORDERLICH (Noch offen)

- [ ] GitHub Secrets konfigurieren (11 Secrets)
- [ ] Vercel Projekt verifizieren
- [ ] Supabase Production URL bestätigen

---

## 🔐 GitHub Secrets Setup

### Benötigte Secrets (11 Total)

| Secret Name                          | Quelle                    | Typ    |
| ------------------------------------ | ------------------------- | ------ |
| `NEXT_PUBLIC_SUPABASE_URL`           | Supabase Dashboard        | Public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`      | Supabase Dashboard        | Public |
| `SUPABASE_SERVICE_ROLE_KEY`          | Supabase Dashboard        | Secret |
| `VERCEL_TOKEN`                       | vercel.com/account/tokens | Secret |
| `VERCEL_ORG_ID`                      | Vercel Settings           | Public |
| `VERCEL_PROJECT_ID`                  | Vercel Project Settings   | Public |
| `STRIPE_SECRET_KEY`                  | Stripe Dashboard          | Secret |
| `STRIPE_WEBHOOK_SECRET`              | Stripe Webhooks           | Secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe Dashboard          | Public |
| `HUGGINGFACE_API_KEY`                | HuggingFace Settings      | Secret |
| `GITHUB_TOKEN`                       | Automatisch vorhanden     | Auto   |

### Schritt-für-Schritt Anleitung

1. **Gehe zu GitHub** → Dein Repo → Settings → Secrets and variables → Actions
2. **Klicke** "New repository secret"
3. **Füge jeden Secret hinzu** (Name & Wert)
4. **Verifiziere** alle 11 Secrets sind vorhanden

Detaillierte Anleitung: `GITHUB_SECRETS_SETUP.md`

---

## ▲ Vercel Konfiguration

### Aktuelle Konfiguration (vercel.json)

```json
{
  "git": {
    "deploymentEnabled": {
      "main": true
    }
  }
}
```

### Vercel Project Settings prüfen

1. **Gehe zu**: vercel.com/dashboard
2. **Wähle**: mydispatch-v2-production (oder ähnlich)
3. **Prüfe**:
   - Framework: Next.js
   - Build Command: `pnpm build`
   - Output Directory: `.next`
   - Install Command: `pnpm install`

### Environment Variables in Vercel

Stelle sicher, dass in Vercel folgende Env Vars gesetzt sind:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `HUGGINGFACE_API_KEY`

### Supabase Integration prüfen

1. **Gehe zu**: Vercel Dashboard → Project → Integrations
2. **Suche**: "Supabase"
3. **Prüfe**: Integration ist aktiv mit korrektem Projekt (`ykfufejycdgwonrlbhzn`)

---

## 🗄️ Supabase Konfiguration

### Projekt-Details

- **Project ID**: `ykfufejycdgwonrlbhzn`
- **Region**: Frankfurt (eu-central-1)
- **URL**: `https://ykfufejycdgwonrlbhzn.supabase.co`

### Wichtige Prüfungen

1. **RLS Policies**: Alle Tabellen haben Row Level Security
2. **Auth**: Email Provider aktiviert
3. **Storage**: Buckets für Dokumente konfiguriert
4. **Edge Functions**: AI-Chat und Auth Functions deployed

### Migration Status prüfen

```bash
# In Supabase CLI:
supabase migration list
```

---

## 🚀 Deployment Workflow

### Option A: Automatisch (Empfohlen)

1. **Commit & Push**

```bash
git add .
git commit -m "feat: ready for production deployment"
git push origin main
```

2. **GitHub Actions startet automatisch**

   - Lint & Type Check
   - Build
   - Deploy to Vercel

3. **Vercel deployed automatisch**
   - Preview URL generiert
   - Production auf my-dispatch.de

### Option B: Manuell

1. **Deployment Check ausführen**

```bash
node scripts/deploy-check.js
```

2. **Bei Erfolg: Push**

```bash
git push origin main
```

3. **Alternativ: Vercel CLI**

```bash
vercel --prod
```

---

## 🧪 Post-Deployment Tests

### Automatische Smoke Tests

Die CI/CD Pipeline führt automatisch aus:

- Health Check: `/api/health`
- Homepage Check: HTTP 200
- API Routes Check: Basis-Endpoints

### Manuelle Prüfungen

1. **Homepage**: https://my-dispatch.de

   - Lädt korrekt
   - Keine Console-Errors

2. **Login**: https://my-dispatch.de/login

   - Formular funktioniert
   - Auth-Flow korrekt

3. **Dashboard**: https://my-dispatch.de/dashboard

   - Nach Login erreichbar
   - Daten werden geladen

4. **API**: https://my-dispatch.de/api/health
   - Gibt JSON-Response zurück

---

## 🔍 Troubleshooting

### Build schlägt fehl

```bash
# Lokal testen:
pnpm build

# Fehler beheben:
node scripts/batch-fixes.js
```

### Deployment schlägt fehl

1. **Prüfe GitHub Secrets** (alle 11 vorhanden?)
2. **Prüfe Vercel Logs** (vercel.com → Deployments)
3. **Prüfe Environment Variables** (in Vercel Dashboard)

### Supabase Connection fehlt

1. **Prüfe URLs** in Vercel Environment Variables
2. **Prüfe Supabase** Dashboard → Project Status
3. **Prüfe Integration** in Vercel → Integrations

### Auth funktioniert nicht

1. **Prüfe** Supabase Auth → Providers
2. **Prüfe** Callback URLs in Supabase
3. **Prüfe** Cookie-Settings in `middleware.ts`

---

## 📊 Monitoring nach Deployment

### Empfohlene Checks

- **Täglich**: Vercel Analytics prüfen
- **Wöchentlich**: Supabase Usage prüfen
- **Monatlich**: Stripe Billing prüfen

### Alerting einrichten

1. **Vercel**: Deployment Notifications aktivieren
2. **Supabase**: Email Alerts für Errors
3. **Stripe**: Webhook Failure Alerts

---

## 🎯 Deployment-Timeline

| Schritt        | Zeit        | Status        |
| -------------- | ----------- | ------------- |
| Code-Review    | 10 min      | ✅ DONE       |
| GitHub Secrets | 20-30 min   | ⚠️ TODO       |
| Push to Main   | 2 min       | 🔜 READY      |
| CI/CD Build    | 5 min       | 🔜 AUTO       |
| Vercel Deploy  | 3 min       | 🔜 AUTO       |
| Smoke Tests    | 2 min       | 🔜 AUTO       |
| **TOTAL**      | **~45 min** | **95% READY** |

---

## ✅ Go-Live Checkliste

### Vor dem Push

- [ ] Alle GitHub Secrets konfiguriert
- [ ] Vercel Project ID korrekt
- [ ] Supabase Integration aktiv
- [ ] `node scripts/deploy-check.js` erfolgreich

### Nach dem Push

- [ ] GitHub Actions: Alle Jobs grün
- [ ] Vercel: Deployment erfolgreich
- [ ] my-dispatch.de: Homepage lädt
- [ ] Login funktioniert
- [ ] Dashboard zeigt Daten

### 24h nach Go-Live

- [ ] Keine Error-Logs in Vercel
- [ ] Keine Auth-Probleme gemeldet
- [ ] Performance akzeptabel
- [ ] Stripe Webhooks funktionieren

---

## 📞 Support

Bei Problemen:

1. **Logs prüfen**: Vercel → Functions → Logs
2. **Supabase**: Dashboard → Logs → Edge Functions
3. **GitHub**: Actions → Failed Workflow → Details

**Status**: 🟢 BEREIT FÜR DEPLOYMENT
**Blocking**: GitHub Secrets Setup (20-30 min)
**ETA Production**: 1-2 Stunden nach Secrets Setup
