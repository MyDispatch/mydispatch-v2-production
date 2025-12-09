# 🚀 MyDispatch - DEPLOYMENT ACTION PLAN

**Generated:** December 9, 2025
**Status:** ⚠️ CONDITIONAL DEPLOYMENT (2-3h Fixes Required)

---

## ⚡ QUICK START: Release-Ready werden in 3 Schritten

### ✋ STOP: Vor dem Deployment

```bash
# Schritt 1: GitHub Secrets prüfen
echo "Checking GitHub Secrets..."
# → Settings → Secrets → Sollte haben: VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID

# Schritt 2: Build lokal testen
pnpm build
# → Sollte erfolgreich sein (51-52 Sekunden)

# Schritt 3: ESLint/TypeScript Check
pnpm quality:check
# → 17 akzeptable Fehler, neue Fehler blockieren
```

### 🔴 BLOCKERS (Must Fix)

#### #1: GitHub Secrets nicht vorhanden

**Impact:** CI/CD Pipeline wird fehlschlagen
**Time to Fix:** 5 min

```
Gehe zu: https://github.com/MyDispatch/mydispatch-v2-production/settings/secrets/actions

Füge hinzu:
1. VERCEL_TOKEN = [Dein Vercel Token]
   → https://vercel.com/account/tokens

2. VERCEL_ORG_ID = [Deine Vercel Org ID]
   → https://vercel.com/account/organizations

3. VERCEL_PROJECT_ID = [Deine Vercel Project ID]
   → Vercel Dashboard → Project Settings → Project ID

Optional (für HuggingFace Integration):
4. HUGGINGFACE_API_KEY = [Dein HF Token]
   → https://huggingface.co/settings/tokens
```

**Verify:**

```bash
# Nach GitHub Secrets hinzufügen, teste einen Push
git add . && git commit -m "test: trigger CI/CD" && git push
# Gehe zu Actions und überprüfe, dass Build erfolgreich ist
```

---

#### #2: Multi-Tenant Isolation: company_id Inkonsistenz

**Impact:** Mögliches Datenleck zwischen Tenants
**Time to Fix:** 1 hour

**Problem:**

```typescript
// middleware.ts Zeile 133:
const { data: profile } = await supabase.from('profiles').select('company_id') // ← profiles hat kein company_id Feld!
```

**Schnelle Lösung:** Denormalisierung

```sql
-- 1. Add column to profiles table
ALTER TABLE profiles ADD COLUMN company_id UUID REFERENCES companies(id);

-- 2. Backfill data
UPDATE profiles p
SET company_id = uc.company_id
FROM user_companies uc
WHERE p.id = uc.user_id;

-- 3. Create index
CREATE INDEX idx_profiles_company_id ON profiles(company_id);

-- 4. Add RLS policy
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_can_view_own_company_id"
  ON profiles FOR SELECT
  USING (
    id = auth.uid() OR
    company_id IN (
      SELECT company_id FROM profiles WHERE id = auth.uid()
    )
  );
```

**Oder:** Code-Variante (kein SQL nötig, aber slower)

```typescript
// middleware.ts
const { data: userCompany } = await supabase
  .from('user_companies')
  .select('company_id')
  .eq('user_id', user.id)
  .single()

const companyId = userCompany?.company_id
// Dann verwenden statt profile.company_id
```

---

#### #3: force-dynamic auf 26+ Pages fehlt

**Impact:** Cache-Lecks zwischen Multi-Tenant-Usern
**Time to Fix:** 15 min

**Problem:** Next.js cacht Server Component Output. Ohne `force-dynamic` sieht User B möglicherweise User A's Daten.

**Lösung:** Alle subscription-required Pages updaten

```typescript
// Oben in jeder dieser Pages:
export const dynamic = 'force-dynamic'

// Betroffene Directories:
app/dashboard/
app/auftraege/
app/fahrer/
app/kunden/
app/fleet/
app/finanzen/
app/rechnungen/
app/statistiken/
app/einstellungen/
app/fahrer-portal/
app/kunden-portal/
app/admin/
app/partner/
app/mydispatch/
```

**Check-Befehl:**

```bash
# Find pages WITHOUT force-dynamic
grep -r "export const dynamic = 'force-dynamic'" app/*/page.tsx | wc -l
# Sollte sein: ~30+ statt aktuell 14

# Add zu fehlenden:
# Manuell oder mit automatischem Script
```

---

#### #4: Stripe Webhook Signatur-Validierung fehlt

**Impact:** Webhook-Forgery möglich
**Time to Fix:** 30 min

**Datei:** `supabase/functions/webhooks/stripe/index.ts`

**Aktuell (FALSCH):**

```typescript
const event = JSON.parse(body) // Akzeptiert beliebige JSON!
```

**Ziel (RICHTIG):**

```typescript
import Stripe from 'https://esm.sh/stripe@13.0.0?target=deno'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  httpClient: Stripe.createFetchHttpClient(),
})

const event = stripe.webhooks.constructEvent(
  body,
  signature,
  Deno.env.get('STRIPE_WEBHOOK_SECRET') || ''
)
```

**Oder:** verwende Stripe CLI zum lokalen Testing

```bash
stripe listen --forward-to http://localhost:3000/api/webhooks/stripe
```

---

## 🟡 HIGH PRIORITY (Sollte implementiert werden)

### Validierung standardisieren

**Zeit:** 2 hours
**Impact:** API Security, Code Quality

Zentrales Validation-Service aufbauen und auf alle API Routes anwenden.

### Unused Code aufräumen

**Zeit:** 1-2 hours
**Impact:** Code Quality, DX

```bash
pnpm lint -- --fix  # Cleanup unused variables
```

---

## 📋 DEPLOYMENT CHECKLIST

### Pre-Deployment (2-3h)

- [ ] **GitHub Secrets konfigurieren**

  - [ ] VERCEL_TOKEN
  - [ ] VERCEL_ORG_ID
  - [ ] VERCEL_PROJECT_ID
  - [ ] HUGGINGFACE_API_KEY (optional)

- [ ] **company_id Denormalisierung**

  - [ ] Migration erstellen (oder Code-Variante nutzen)
  - [ ] Backfill durchführen
  - [ ] Tests durchlaufen

- [ ] **force-dynamic auf Pages hinzufügen**

  - [ ] 26+ fehlende Pages identifizieren
  - [ ] `export const dynamic = 'force-dynamic'` hinzufügen
  - [ ] Deploy zu Preview prüfen

- [ ] **Stripe Webhook Signatur validieren**

  - [ ] Edge Function aktualisieren
  - [ ] Mit `stripe listen` lokal testen

- [ ] **Local Build Test**
  - [ ] `pnpm install` erfolgreich
  - [ ] `pnpm build` erfolgreich (51-52s)
  - [ ] `pnpm lint` nur akzeptable Fehler

### Testing (1h)

- [ ] **Multi-Tenant Isolation Tests**

  ```bash
  # Scenario 1: User from Company A cannot see Company B's data
  # Scenario 2: Subscription checks work correctly
  # Scenario 3: Master account bypasses checks
  ```

- [ ] **E2E Tests durchlaufen**

  ```bash
  pnpm test:e2e
  ```

- [ ] **Manual Testing**
  - [ ] Login flow funktioniert
  - [ ] Dashboard laden prüfen (keine Cache-Lecks)
  - [ ] Booking erstellen/updaten
  - [ ] Chat funktioniert

### Pre-Production (30 min)

- [ ] Vercel Environment Variables gesetzt
- [ ] Supabase RLS Policies überprüft
- [ ] Stripe Webhook URL korrekt konfiguriert
- [ ] Monitoring/Logging aktiviert

### Go-Live (15 min)

- [ ] Deploy zu Production auf Vercel
  ```bash
  vercel --prod
  ```
- [ ] Health Check durchführen
- [ ] Monitoring Dashboard überprüfen
- [ ] Team benachrichtigen

---

## 🎯 Kritische Fehler: Detaillierte Behebung

### Fehler 1: GitHub Secrets

**Error:**

```
Context access might be invalid: VERCEL_TOKEN
```

**Ursache:** Secret wird in GitHub Workflow referenziert, aber nicht in Repository konfiguriert.

**Fix:**

```yaml
# .github/workflows/deployment-pipeline.yml Zeile 41
with:
  vercel-token: ${{ secrets.VERCEL_TOKEN }} # ← Muss in GitHub Secrets sein
```

**Schritte:**

1. https://github.com/MyDispatch/mydispatch-v2-production/settings/secrets/actions
2. "New repository secret"
3. Name: VERCEL_TOKEN
4. Value: [Token von vercel.com/account/tokens]
5. Add secret

---

### Fehler 2: company_id nicht in profiles

**Error:**

```
SELECT company_id FROM profiles ...
column "profiles.company_id" does not exist
```

**Ursache:** profiles.company_id Feld wurde nicht erstellt.

**Fix Option A: SQL Migration**

```sql
BEGIN;
ALTER TABLE profiles ADD COLUMN company_id UUID REFERENCES companies(id);
UPDATE profiles p SET company_id = uc.company_id
  FROM user_companies uc WHERE p.id = uc.user_id;
CREATE INDEX idx_profiles_company_id ON profiles(company_id);
COMMIT;
```

**Fix Option B: Code-Workaround (schneller, nicht ideal)**

```typescript
// middleware.ts
const { data: userCompany } = await supabase
  .from('user_companies')
  .select('company_id')
  .eq('user_id', user.id)
  .single()

const companyId = userCompany?.company_id
// Verwende companyId statt profile?.company_id
```

---

### Fehler 3: Cache-Lecks zwischen Tenants

**Error:** User A logged in → Cache wird gespeichert → User B sieht User A's Dashboard

**Ursache:** `export const dynamic = 'force-dynamic'` fehlt auf Pages.

**Fix:**

```typescript
// app/dashboard/page.tsx
export const dynamic = 'force-dynamic' // ← MUSS diese Zeile haben!

export default async function DashboardPage() {
  // Wird IMMER neu gerendert, nicht gecacht
}
```

---

### Fehler 4: Stripe Webhook-Forgery

**Error:** Beliebige JSON wird als Webhook akzeptiert

**Ursache:** Signatur wird nicht validiert (nur placeholder).

**Fix:**

```typescript
// supabase/functions/webhooks/stripe/index.ts
import Stripe from 'https://esm.sh/stripe@13.0.0?target=deno'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '')

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  try {
    const body = await req.text()
    const signature = req.headers.get('stripe-signature')

    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      Deno.env.get('STRIPE_WEBHOOK_SECRET') || ''
    )

    // Handle trusted event
    console.log(`Verified event: ${event.type}`)

    return new Response(JSON.stringify({ received: true }), { status: 200 })
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown' }),
      { status: 400 }
    )
  }
})
```

---

## 📊 Success Criteria

### Deployment ist erfolgreich wenn:

- ✅ GitHub Actions CI/CD läuft erfolgreich bis Deployment
- ✅ Vercel Preview Deployment erfolgreich
- ✅ Vercel Production Deployment erfolgreich
- ✅ Login funktioniert
- ✅ Dashboard lädt ohne Cache-Lecks
- ✅ Multi-Tenant Tests bestanden (Company Isolation)
- ✅ Stripe Webhook wird korrekt validiert
- ✅ Keine JavaScript Errors in Browser Console
- ✅ Performance: Pagespeed >80 (Lighthouse)

### Monitoring nach Launch

```bash
# Vercel Logs überprüfen
vercel logs --prod

# Supabase Logs
supabase functions logs

# Error Tracking (wenn konfiguriert)
# Sentry / LogTail Dashboard
```

---

## 🆘 Troubleshooting

### Build schlägt fehl: "Module not found"

**Ursache:** `pnpm install` nicht gelaufen oder Dependencies veraltet

**Fix:**

```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm build
```

### "Cannot find Supabase environment variables"

**Ursache:** `.env.local` nicht gesetzt

**Fix:**

```bash
# Kopiere .env.example zu .env.local
cp .env.example .env.local

# Füge echte Werte ein:
NEXT_PUBLIC_SUPABASE_URL=https://ykfufejycdgwonrlbhzn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
# etc.
```

### "RLS policy violation"

**Ursache:** company_id Filter nicht korrekt

**Fix:**

```sql
-- Debug: Überprüfe, ob RLS Policies existieren
SELECT * FROM pg_policies WHERE tablename = 'bookings';

-- Überprüfe current user:
SELECT auth.uid();

-- Teste Query manuell
SELECT * FROM bookings WHERE company_id = 'XXX' LIMIT 1;
```

---

## 📞 Nächste Schritte

### Sofort (Today)

1. GitHub Secrets konfigurieren (5 min) ← **START HERE**
2. Local build testen (10 min)
3. Force-dynamic zu Pages hinzufügen (15 min)

### Heute (Today)

4. Multi-Tenant company_id Fix (1 hour)
5. Stripe Webhook Validation (30 min)
6. E2E Tests durchlaufen (30 min)

### Preview Deploy (Heute)

7. `git push` → GitHub Actions Trigger
8. Vercel Preview Review
9. Testing auf Preview URL

### Production Deploy (Morgen)

10. Final Testing
11. `vercel --prod`
12. Go-Live Monitoring

---

**Status:** 🚀 Ready for Conditional Deployment
**Estimated Time to Production:** 2-3 hours
**Next Action:** Configure GitHub Secrets →
