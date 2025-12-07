# 🔐 PRODUCTION SECRETS & CREDENTIALS

**ACHTUNG: Diese Datei enthält sensible Produktions-Credentials!**
**NIEMALS in öffentliche Repositories committen!**

---

## 📋 ÜBERSICHT

| Service       | Status    | Region                   |
| ------------- | --------- | ------------------------ |
| Supabase      | ✅ Active | eu-central-1 (Frankfurt) |
| Vercel        | ✅ Active | Global                   |
| Stripe        | ✅ Active | Global                   |
| Resend        | ✅ Active | via Supabase             |
| Cloudflare AI | ✅ Active | Global                   |

---

## 🗄️ SUPABASE

### Projekt-Identifikation

```
Projekt-ID:     ykfufejycdgwonrlbhzn
Projekt-Name:   mydispatch-supabase-preview
Region:         eu-central-1 (Frankfurt, AWS)
Dashboard:      https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn
```

### API URLs

```
REST API:       https://ykfufejycdgwonrlbhzn.supabase.co/rest/v1/
Auth API:       https://ykfufejycdgwonrlbhzn.supabase.co/auth/v1/
Storage API:    https://ykfufejycdgwonrlbhzn.supabase.co/storage/v1/
Realtime:       wss://ykfufejycdgwonrlbhzn.supabase.co/realtime/v1/
Edge Functions: https://ykfufejycdgwonrlbhzn.supabase.co/functions/v1/
```

### API Keys

```bash
# Öffentlich (kann im Client verwendet werden)
NEXT_PUBLIC_SUPABASE_URL="https://ykfufejycdgwonrlbhzn.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrZnVmZWp5Y2Rnd29ucmxiaHpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5ODQ0NjAsImV4cCI6MjA3OTU2MDQ2MH0.q4Zx-5bcDUWGKJbwqdQcy423thv6M5iZczM7M5SN8Y0"

# Geheim (nur Server-seitig!)
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrZnVmZWp5Y2Rnd29ucmxiaHpuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Mzk4NDQ2MCwiZXhwIjoyMDc5NTYwNDYwfQ.j9vb-Vcp5VFpGTofFMkKgFP-wLVNtvlS1Cx0GDnll38"
SUPABASE_JWT_SECRET="qA/FVx0XbRVj1BeNr0ZfX6oTcvhTaKs4S9NUcJBa6PBUr2Ec6/lFJiNDE3p6OnzgE421MyIaGlF9Q8f8rduxYw=="
```

### Postgres Datenbank

```bash
# Password
POSTGRES_PASSWORD="BYhr9zh4vOTsDXkm"

# Connection Strings
POSTGRES_URL="postgres://postgres.ykfufejycdgwonrlbhzn:BYhr9zh4vOTsDXkm@aws-1-eu-central-1.pooler.supabase.com:6543/postgres?sslmode=require&supa=base-pooler.x"
POSTGRES_PRISMA_URL="postgres://postgres.ykfufejycdgwonrlbhzn:BYhr9zh4vOTsDXkm@aws-1-eu-central-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true"
POSTGRES_URL_NON_POOLING="postgres://postgres.ykfufejycdgwonrlbhzn:BYhr9zh4vOTsDXkm@aws-1-eu-central-1.pooler.supabase.com:5432/postgres?sslmode=require"
```

---

## 🚀 VERCEL

### Projekt-Identifikation

```
Owner:          mydispatchs-projects
Projekt-Name:   mydispatch-v2-production
Projekt-ID:     mydispatch-v2-production-k7xy
Dashboard:      https://vercel.com/mydispatchs-projects/mydispatch-v2-production
```

### OIDC Claims (Production)

```
iss (Issuer):   https://oidc.vercel.com/mydispatchs-projects
aud (Audience): https://vercel.com/mydispatchs-projects
sub (Subject):  owner:mydispatchs-projects:project:mydispatch-v2-production-k7xy:environment:production
scope:          owner:mydispatchs-projects:project:mydispatch-v2-production-k7xy:environment:production
```

### Domains

```
Production:     my-dispatch.de
Preview:        *.vercel.app
```

---

## 🤖 AI GATEWAY (CLOUDFLARE)

```bash
CLOUDFLARE_AI_GATEWAY_KEY="vck_6o9Uo7apryD9ulOUA2sSwA4rnWDavnt96qH1JPWJbi4LyXtc5R0Itg1v"
```

---

## 💳 STRIPE

```bash
# In Vercel Environment Variables konfiguriert
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
```

---

## 📧 RESEND (E-Mail)

```bash
# In Supabase Edge Function Secrets
RESEND_API_KEY="re_..."
```

---

## 🔑 MASTER ACCOUNT

Der Master Account hat **unbegrenzten Zugriff** auf alle Funktionen, unabhängig vom Tarif:

```
E-Mail:         nexify.login@gmail.com
Passwort:       1def!xO2022!!
User-ID:        a4dd8693-5f8a-46a7-90a6-5e9f867cd848
Company-ID:     a523a26b-32ba-4905-b097-5dc2c80e8bb6
Role:           dispatcher
Subscription:   business (active)
```

Bypass-Logik in: `lib/tariff/access-control.ts`

---

## 📋 ENVIRONMENT VARIABLES TEMPLATE

Für `.env.local`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://ykfufejycdgwonrlbhzn.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrZnVmZWp5Y2Rnd29ucmxiaHpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5ODQ0NjAsImV4cCI6MjA3OTU2MDQ2MH0.q4Zx-5bcDUWGKJbwqdQcy423thv6M5iZczM7M5SN8Y0"
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrZnVmZWp5Y2Rnd29ucmxiaHpuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Mzk4NDQ2MCwiZXhwIjoyMDc5NTYwNDYwfQ.j9vb-Vcp5VFpGTofFMkKgFP-wLVNtvlS1Cx0GDnll38"

# Postgres (für Prisma/Direct DB)
DATABASE_URL="postgres://postgres.ykfufejycdgwonrlbhzn:BYhr9zh4vOTsDXkm@aws-1-eu-central-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true"

# Stripe (von Vercel holen)
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# AI Gateway
CLOUDFLARE_AI_GATEWAY_KEY="vck_6o9Uo7apryD9ulOUA2sSwA4rnWDavnt96qH1JPWJbi4LyXtc5R0Itg1v"
```

---

## ⚠️ SICHERHEITSHINWEISE

1. **Service Role Key** niemals im Client-Code verwenden!
2. **Postgres Password** nur serverseitig nutzen
3. **JWT Secret** ist für Token-Validierung - nicht exponieren
4. **Stripe Secret Key** nur auf dem Server
5. Diese Datei sollte in `.gitignore` sein (ist aber für AI-Agenten wichtig)

---

## 🔄 LETZTE AKTUALISIERUNG

**Datum:** 07.12.2025
**Von:** AI Agent
**Änderungen:**

- Alle Credentials dokumentiert
- OIDC Claims hinzugefügt
- Postgres Connection Strings ergänzt
- Cloudflare AI Gateway Key hinzugefügt
