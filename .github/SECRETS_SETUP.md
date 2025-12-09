# GitHub Secrets Konfiguration für MyDispatch CI/CD

Diese Secrets müssen in GitHub unter **Settings > Secrets and variables > Actions** konfiguriert werden.

## Erforderliche Secrets

### Supabase

| Secret Name                     | Beschreibung                              | Wo zu finden                        |
| ------------------------------- | ----------------------------------------- | ----------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase Projekt URL                      | Supabase Dashboard > Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Anonymous Key                    | Supabase Dashboard > Settings > API |
| `SUPABASE_SERVICE_ROLE_KEY`     | Supabase Service Role Key (Server-seitig) | Supabase Dashboard > Settings > API |

### Vercel Deployment

| Secret Name         | Beschreibung           | Wo zu finden                              |
| ------------------- | ---------------------- | ----------------------------------------- |
| `VERCEL_TOKEN`      | Vercel API Token       | vercel.com > Settings > Tokens            |
| `VERCEL_ORG_ID`     | Vercel Organisation ID | vercel.com > Settings > General           |
| `VERCEL_PROJECT_ID` | Vercel Projekt ID      | vercel.com > Projekt > Settings > General |

### AI Integration

| Secret Name           | Beschreibung         | Wo zu finden                              |
| --------------------- | -------------------- | ----------------------------------------- |
| `HUGGINGFACE_API_KEY` | Hugging Face API Key | huggingface.co > Settings > Access Tokens |

### Cron Jobs

| Secret Name   | Beschreibung                          | Wie erstellen                     |
| ------------- | ------------------------------------- | --------------------------------- |
| `CRON_SECRET` | Geheimer Schlüssel für Cron-Endpunkte | Zufällige Zeichenkette generieren |

## Optionale Secrets

### Zahlungen (Stripe)

| Secret Name             | Beschreibung          |
| ----------------------- | --------------------- |
| `STRIPE_SECRET_KEY`     | Stripe Secret Key     |
| `STRIPE_WEBHOOK_SECRET` | Stripe Webhook Secret |

### E-Mail (Resend)

| Secret Name      | Beschreibung   |
| ---------------- | -------------- |
| `RESEND_API_KEY` | Resend API Key |

### Google Maps

| Secret Name           | Beschreibung        |
| --------------------- | ------------------- |
| `GOOGLE_MAPS_API_KEY` | Google Maps API Key |

## Secrets hinzufügen

1. Gehe zu: https://github.com/MyDispatch/mydispatch-v2-production/settings/secrets/actions
2. Klicke auf "New repository secret"
3. Gib den Secret-Namen ein (exakt wie oben)
4. Füge den Wert ein
5. Klicke auf "Add secret"

## Vercel Secrets

Die gleichen Secrets müssen auch in Vercel konfiguriert werden:

1. Gehe zu: https://vercel.com/mydispatch/mydispatch-v2-production/settings/environment-variables
2. Füge jede Variable hinzu
3. Wähle die Umgebungen: Production, Preview, Development

## Aktuelle Projekt-Konfiguration

### Supabase

- **Projekt-ID**: `ykfufejycdgwonrlbhzn`
- **Projekt-Name**: `MyDispatch_v0`
- **URL**: `https://ykfufejycdgwonrlbhzn.supabase.co`
- **Region**: Frankfurt (eu-central-1)

### Vercel

- **Projekt-ID**: `prj_xScv2ob4tTu8QCJNZgQMXm54eqPs`
- **Projekt-Name**: `mydispatch-v2-production`
- **Team**: `mydispatchs-projects`
- **Production URL**: `https://my-dispatch.de`

### GitHub

- **Repository**: `MyDispatch/mydispatch-v2-production`
- **Branch**: `main`

## MCP Server Konfiguration

Die zentrale MCP-Konfiguration befindet sich in:

```
config/mcp-unified.json
```

Diese Datei enthält alle MCP-Server-Definitionen für:

- Supabase (Database, Auth, Storage)
- Vercel (Deployments)
- GitHub (Repository)
- Stripe (Payments)
- HuggingFace (AI)
- Resend (Email)
- Cloudflare (AI Gateway)
- Playwright (Testing)
