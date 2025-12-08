# GitHub Secrets Setup Guide

Dieses Dokument beschreibt, wie man GitHub Secrets für die MyDispatch v2 CI/CD Pipeline einrichtet.

## 🚀 Schnellstart

### Option 1: Automatisches Setup (empfohlen)

```bash
# GitHub CLI erforderlich
brew install gh  # macOS
# oder siehe: https://cli.github.com

# Authentifizierung
gh auth login

# Setup Script ausführen
bash scripts/setup-github-secrets.sh
```

### Option 2: Manuelles Setup

Gehe zu: https://github.com/MyDispatch/mydispatch-v2-production/settings/secrets/actions

## 📋 Erforderliche Secrets

### Vercel Deployment
- `VERCEL_TOKEN` - Vercel CLI Token (vck_...)
- `VERCEL_ORG_ID` - Vercel Organization ID
- `VERCEL_PROJECT_ID` - `prj_xScv2ob4tTu8QCJNZgQMXm54eqPs`

### Cron Jobs & Scheduler
- `CRON_SECRET` - Sicheres Token zur Authentifizierung von Cron Jobs

### Supabase
- `NEXT_PUBLIC_SUPABASE_URL` - https://ykfufejycdgwonrlbhzn.supabase.co
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Öffentlicher Anon Key
- `SUPABASE_SERVICE_ROLE_KEY` - Service Role Key (geheim!)

### Stripe (optional)
- `STRIPE_SECRET_KEY` - Stripe Secret Key
- `STRIPE_WEBHOOK_SECRET` - Stripe Webhook Signing Secret

### AI Services
- `HUGGINGFACE_API_KEY` - HuggingFace API Token
- `AI_GATEWAY_API_KEY` - `vck_8GGkJ34zmsaNjvXEBnYpInRJqMCTO8FivfNAAhR4gbSQTU5CoT0FM1l0`

## 🔐 Sicherheit

✅ **Niemals**:
- Secrets in Code committen
- Secrets in Logs ausgeben
- Secrets in `.env` Dateien speichern (`.env.local` ist `.gitignore`d)

✅ **Immer**:
- GitHub Secrets für sensible Daten verwenden
- Token regelmäßig rotieren (90 Tage)
- OIDC verwenden statt statischer Tokens

## 📝 Secrets anzeigen

```bash
# Alle Secrets auflisten
gh secret list

# Secret Details anzeigen (nur Name/Update-Zeit)
gh secret view <NAME>
```

## 🔄 Secrets aktualisieren

```bash
# Update Secret
gh secret set <NAME> --body "new_value"

# Secret löschen
gh secret delete <NAME>
```

## 🧪 Secrets testen

```bash
# Lokalen Build mit echten Secrets durchführen
source .env.local
pnpm build

# GitHub Actions Logs überprüfen
gh run list
gh run view <RUN_ID>
```

## 📊 Monitoring

- GitHub Actions Logs: https://github.com/MyDispatch/mydispatch-v2-production/actions
- Vercel Dashboard: https://vercel.com/mydispatchs-projects
- Cron Job Status: Vercel > Crons > View Logs

## 🆘 Troubleshooting

### "Secrets not found" Fehler
```bash
# Überprüfe ob Secret existiert
gh secret list | grep VERCEL_TOKEN

# Überprüfe Zugriff
gh secret view VERCEL_TOKEN
```

### Deployment schlägt fehl
```bash
# Anzeige Workflow Logs
gh run view <RUN_ID> --log

# Überprüfe Secret-Werte lokal
echo $VERCEL_TOKEN
```

### Cron Jobs laufen nicht
```bash
# Überprüfe CRON_SECRET in vercel.json
cat vercel.json | grep crons

# Teste manuell
curl -H "Authorization: Bearer $CRON_SECRET" \
  https://my-dispatch.de/api/cron/auto-fix
```

---

**Dokumentation:** docs/VERCEL_SECRETS_CONFIGURATION.md  
**Setup Script:** scripts/setup-github-secrets.sh
