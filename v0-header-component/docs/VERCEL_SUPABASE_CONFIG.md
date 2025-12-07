# Vercel Supabase Konfiguration

## Problem: "Supabase-Konfiguration fehlt"

Diese Fehlermeldung erscheint, wenn die Supabase-Umgebungsvariablen in Vercel nicht konfiguriert sind.

## Lösung: Environment Variables in Vercel setzen

### Schritt 1: Vercel Dashboard öffnen

1. Gehe zu: https://vercel.com/mydispatch/mydispatch-v2-production
2. Klicke auf **Settings** → **Environment Variables**

### Schritt 2: Variablen hinzufügen

Füge folgende Umgebungsvariablen hinzu:

| Variable Name                   | Wert                                                                                                                                                                                                               | Environment                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | `https://ykfufejycdgwonrlbhzn.supabase.co`                                                                                                                                                                         | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5iZGdhbWphZ21wdHdwaHpxa3BlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ5NzA3MDYsImV4cCI6MjA4MDU0NjcwNn0.Ic7Zi-9_aiIA4HXPWGicrfomhiKUHaSPofpx0skCZDg` | Production, Preview, Development |

### Schritt 3: Optionale Variablen (für erweiterte Funktionen)

| Variable Name               | Beschreibung                                    |
| --------------------------- | ----------------------------------------------- |
| `SUPABASE_SERVICE_ROLE_KEY` | Service Role Key für Server-seitige Operationen |
| `CRON_SECRET`               | Geheimer Schlüssel für Cron-Jobs                |
| `HUGGINGFACE_API_KEY`       | API-Key für AI-Bot-Integration                  |

### Schritt 4: Deployment triggern

Nach dem Hinzufügen der Variablen:

1. Gehe zu **Deployments**
2. Klicke auf **Redeploy** beim letzten Deployment
3. Wähle **"Redeploy with existing Build Cache"** = **AUS**

## Verifizierung

Nach dem Deployment sollte die Login-Seite ohne Fehlermeldung funktionieren.

---

## Technische Details

Die Login-Seite prüft die Umgebungsvariablen in `app/auth/login/page.tsx`:

```typescript
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase-Konfiguration fehlt. Bitte kontaktieren Sie den Support.')
}
```

Diese Variablen müssen als **NEXT*PUBLIC*** Präfix haben, damit sie im Browser verfügbar sind.

