# Vercel Secrets & Configuration Management

**Projekt:** MyDispatch v2 (mydispatch-v2-production-k7xy)  
**Region:** Frankfurt (fra1, EU-Central-1)  
**Stand:** 2025-12-08

---

## 📋 Vercel Projekt Informationen

| Attribut | Wert |
|----------|------|
| **Project ID** | `prj_xScv2ob4tTu8QCJNZgQMXm54eqPs` |
| **Project Name** | `mydispatch-v2-production-k7xy` |
| **Framework** | Next.js 16 (Turbopack) |
| **Region** | Frankfurt (fra1) |
| **Production URL** | https://my-dispatch.de |

---

## 🔑 Secrets & Umgebungsvariablen

### 1. Vercel Authentifizierung

```bash
VERCEL_TOKEN: vck_8GGkJ34zmsaNjvXEBnYpInRJqMCTO8FivfNAAhR4gbSQTU5CoT0FM1l0
VERCEL_ORG_ID: mydispatchs-projects
VERCEL_PROJECT_ID: prj_xScv2ob4tTu8QCJNZgQMXm54eqPs
```

**Verwendung:** GitHub Actions Deployment, Vercel CLI

### 2. AI Gateway Integration

```bash
AI_GATEWAY_API_KEY: vck_8GGkJ34zmsaNjvXEBnYpInRJqMCTO8FivfNAAhR4gbSQTU5CoT0FM1l0
```

**Verwendung:** AI-Anfragen über Vercel Gateway, Rate-Limiting

### 3. Cron Jobs & Scheduler

```bash
CRON_SECRET: [SECURE_RANDOM_STRING]
```

**Schedule:**
- `0 */2 * * *` - Bot Monitor (alle 2 Stunden)
- `0 3 * * *` - Auto-Fix (täglich 3 Uhr UTC)
- `0 3 * * 0` - Optimize (Sonntag 3 Uhr UTC)
- `0 4 * * *` - Prompt Optimize (täglich 4 Uhr UTC)
- `0 5 * * *` - Self-Heal (täglich 5 Uhr UTC)

### 4. OIDC Token (GitHub Actions Integration)

```bash
OIDC_ISSUER: https://oidc.vercel.com/mydispatchs-projects
OIDC_AUDIENCE: https://vercel.com/mydispatchs-projects
OIDC_TOKEN_ENDPOINT: https://oidc.vercel.com/token
```

**Claim Details:**
- **Subject:** `owner:mydispatchs-projects:project:mydispatch-v2-production-k7xy:environment:production`
- **Gültigkeit:** 1 Stunde

---

## 📝 Konfiguration in GitHub Secrets

### Erforderliche GitHub Secrets für CI/CD

```yaml
VERCEL_TOKEN: [Oben genannter Token]
VERCEL_ORG_ID: mydispatchs-projects
VERCEL_PROJECT_ID: prj_xScv2ob4tTu8QCJNZgQMXm54eqPs
CRON_SECRET: [Generiert und sicher gespeichert]
```

---

## 🔒 Sicherheit

### Best Practices

1. ✅ **Tokens rotieren** - Alle 90 Tage
2. ✅ **Minimale Berechtigungen** - Nur notwendige Scopes
3. ✅ **Geheimnisse maskieren** - In Logs und Ausgaben
4. ✅ **Audit Logs** - Vercel & GitHub überwachen
5. ✅ **OIDC verwenden** - Statt statischer Tokens wo möglich

### Token Rotation

```bash
# 1. Neuen Token generieren
vercel update-oidc

# 2. In GitHub Secrets aktualisieren
# 3. Alt Token widerrufen

# 4. Deployment testen
# 5. Alte Token aus Dokumentation entfernen
```

---

## 🚀 Deployment Workflow

### Production Deployment

```bash
# Automatisch bei Push zu main
- GitHub Action triggered
- OIDC Token Exchange
- Vercel CLI Deploy
- Cron Jobs konfiguriert
- Health Checks laufen
```

### Cron Jobs

Alle Cron Jobs verwenden `CRON_SECRET` zur Authentifizierung:

```typescript
// Beispiel: app/api/cron/auto-fix/route.ts
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  // Verify CRON_SECRET
  const secret = request.headers.get('authorization')
  if (secret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  // Ausführung...
}
```

---

## 📊 Monitoring & Alerts

### Vercel Status

- **Dashboard:** https://vercel.com/mydispatchs-projects/mydispatch-v2-production-k7xy
- **Analytics:** Traffic, Performance, Errors
- **Cron Logs:** Alle Jobausführungen loggiert

### GitHub Actions Logs

- **Workflow:** `.github/workflows/ci-cd.yml`
- **OIDC Token Exchange:** Automatisch gemanagt
- **Deployment Status:** Real-time Updates

---

## 🔧 Troubleshooting

### Cron Job fehlgeschlagen

```bash
# 1. Prüfe CRON_SECRET korrekt gespeichert
echo $CRON_SECRET

# 2. Vercel Logs anschauen
vercel logs <path-to-function>

# 3. Test lokal
curl -H "Authorization: Bearer $CRON_SECRET" \
  https://my-dispatch.de/api/cron/auto-fix
```

### OIDC Token Fehler

```bash
# Neu generieren
vercel update-oidc

# GitHub Actions Logs prüfen
# Workflow: GitHub Actions > CI/CD Pipeline > OIDC Step
```

---

## 📝 Zuletzt aktualisiert

- **Datum:** 2025-12-08
- **Konfiguriert durch:** GitHub Copilot
- **Status:** ✅ Aktiv und konfiguriert
