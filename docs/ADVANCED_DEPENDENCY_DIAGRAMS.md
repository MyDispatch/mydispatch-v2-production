# 🔗 MyDispatch - Advanced Abhängigkeits-Diagramme

**Version:** 2.0.2 | **Datum:** 08.12.2025 | **Purpose:** Tiefe Abhängigkeits-Analyse

---

## 1️⃣ Auth-Flow mit allen Abhängigkeiten

```
┌─────────────────────────────────────────────────────────────┐
│ USER AUTHENTICATION & SESSION FLOW                         │
└─────────────────────────────────────────────────────────────┘

┌─────────────────┐
│  User Login     │ (Browser)
│  /auth/login    │
└────────┬────────┘
         │
         ├─────────────────────────────────────────────────────────┐
         │                                                         │
         ▼                                                         │
  ┌────────────────────────┐                                      │
  │ lib/supabase/client.ts │                                      │
  │ createClient()         │ ← NO await! (Browser)               │
  └────────┬───────────────┘                                      │
           │                                                       │
           ▼                                                       │
  ┌──────────────────────────────┐                               │
  │ supabase.auth                │                               │
  │ .signInWithPassword()        │                               │
  │ .signUpWithPassword()        │                               │
  │ .signInWithOAuth()           │                               │
  └────────┬─────────────────────┘                               │
           │                                                       │
           │ Success ────────────────────────────────┐            │
           │                                         │            │
           ▼                                         ▼            │
  ┌─────────────────────┐             ┌──────────────────────┐  │
  │ Session Cookie      │             │ OAuth Redirect       │  │
  │ Stored in Browser   │             │ /api/auth/callback   │  │
  └─────────────────────┘             └──────────┬───────────┘  │
           │                                      │              │
           │                                      ▼              │
           │                         ┌──────────────────────────┐│
           │                         │ lib/supabase/server.ts  ││
           │                         │ await createClient()    ││
           │                         │ (Server-Side)           ││
           │                         └──────────┬───────────────┘│
           │                                    │                 │
           └────────────────────────┬───────────┘                 │
                                    │                             │
                                    ▼                             │
                         ┌──────────────────────┐                │
                         │ Set Session Cookie   │                │
                         │ (Secure, HttpOnly)   │                │
                         └──────────┬───────────┘                │
                                    │                             │
                                    ▼                             │
                         ┌──────────────────────┐                │
                         │ Redirect to          │                │
                         │ /dashboard           │                │
                         └──────────┬───────────┘                │
                                    │                             │
                                    ▼                             │
                         ┌──────────────────────┐                │
                         │ All Subsequent       │                │
                         │ Requests Include     │                │
                         │ Cookie (Automatic)   │                │
                         └──────────┬───────────┘                │
                                    │                             │
                                    ▼                             │
                         ┌──────────────────────┐                │
                         │ middleware.ts        │                │
                         │ (On Every Request)   │                │
                         └──────────┬───────────┘                │
                                    │                             │
                        ┌───────────┴───────────┐               │
                        │                       │               │
                        ▼                       ▼               │
         ┌──────────────────────┐  ┌──────────────────────┐   │
         │ Check Auth Session   │  │ Get Company-ID       │   │
         │ (lib/supabase/ssr)   │  │ (from profiles)      │   │
         └──────────┬───────────┘  └──────────┬───────────┘   │
                    │                          │               │
                    ▼                          ▼               │
         ┌──────────────────────┐  ┌──────────────────────┐   │
         │ Check Subscription   │  │ Load company_id      │   │
         │ (lib/tariff)         │  │ (Multi-Tenant)       │   │
         └──────────┬───────────┘  └──────────┬───────────┘   │
                    │                          │               │
         ┌──────────┴──────────┐               │               │
         │                     │               │               │
         │ active?             │               │               │
         │                     │               │               │
    ┌────▼───┐          ┌──────▼────┐        │               │
    │  YES   │          │    NO      │        │               │
    └────┬───┘          └──────┬─────┘        │               │
         │                     │               │               │
         ▼                     ▼               ▼               │
    ┌─────────────┐      ┌────────────┐  ┌────────────┐    │
    │ Continue    │      │ Redirect   │  │ Pass       │    │
    │ to Route    │      │ to         │  │ company_id │    │
    │ /dashboard  │      │ /sub-      │  │ to Page    │    │
    │             │      │ required   │  │            │    │
    └─────────────┘      └────────────┘  └────────────┘    │
                                                             │
└─────────────────────────────────────────────────────────────┘

KEY DEPENDENCIES:
├─ @supabase/ssr (middleware auth)
├─ @supabase/supabase-js (client auth)
├─ lib/supabase/server.ts (server auth)
├─ lib/supabase/client.ts (client auth)
├─ middleware.ts (on every request)
├─ lib/tariff/access-control.ts (subscription check)
└─ database.profiles + database.user_companies (multi-tenant)
```

---

## 2️⃣ Multi-Tenant Isolation - Komplete Data-Flow

```
┌──────────────────────────────────────────────────────────────┐
│ MULTI-TENANT DATA ISOLATION                                 │
└──────────────────────────────────────────────────────────────┘

REQUEST kommt an
  │
  ├─────────────────────────────────────────┐
  │                                         │
  ▼                                         │
middleware.ts                              │
  │                                         │
  ├─ Hole auth.users.id                    │
  │                                         │
  ├─ SELECT company_id                     │
  │  FROM user_companies                   │
  │  WHERE user_id = auth.uid()            │
  │                                         │
  └─ Speichere in request context          │
        ↓                                   │
      request.headers['x-company-id'] ← ──┘
             │
             ▼
    API Route / Server Component
             │
             ├─ Hole companyId aus context
             │
             ├─ Datenbank-Query: IMMER
             │  .eq('company_id', companyId)
             │
             ├─ Supabase RLS Policy prüft:
             │  WHERE company_id IN (
             │    SELECT company_id
             │    FROM user_companies
             │    WHERE user_id = auth.uid()
             │  )
             │
             ├─ DB gibt nur Daten zurück wo:
             │  - Data.company_id = User.company_id
             │
             └─ User sieht NUR seine Daten ✅
                  └─ Daten anderer Mandanten unsichtbar ✅

FEHLER-BEISPIELE:
═══════════════════

❌ FALSCH #1: Keine company_id Filter
───────────────────────────────────────
SELECT * FROM bookings;
  └─ SICHERHEIT: User sieht ALLE bookings (Datenleck!)

❌ FALSCH #2: company_id aber falsche Quelle
──────────────────────────────────────────────
const companyId = request.query.company_id; // von URL!
SELECT * FROM bookings WHERE company_id = companyId;
  └─ SICHERHEIT: User kann company_id in URL manipulieren

❌ FALSCH #3: Supabase Client-Side ohne RLS
──────────────────────────────────────────────
// Client-Side - keine Server-Validierung!
const data = await supabase
  .from('bookings')
  .select('*')
  .eq('company_id', request.query.company_id)
  └─ SICHERHEIT: User kann URL manipulieren

✅ RICHTIG #1: Server-Side mit echtem company_id
──────────────────────────────────────────────────
// Server Component oder API Route
const supabase = await createClient() // Server-Side!
const user = await supabase.auth.getUser()
const { data: profile } = await supabase
  .from('profiles')
  .select('company_id')
  .eq('id', user.id)
  .single()

const { data } = await supabase
  .from('bookings')
  .select('*')
  .eq('company_id', profile.company_id) // Aus DB, nicht URL!

✅ RICHTIG #2: RLS macht Last-Mile-Check
───────────────────────────────────────────
// Server Query mit RLS Policy Fallback
const data = await supabase
  .from('bookings')
  .select('*')
  .eq('company_id', userCompanyId) // App-Level
  // RLS Policy macht Second Check:
  // WHERE company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid())

KEY DEPENDENCIES:
├─ middleware.ts (company_id extrahieren)
├─ user_companies table (user → company mapping)
├─ profiles.company_id (denormalisiert)
├─ Alle Daten-Tabellen (company_id column)
├─ RLS Policies (database level security)
├─ lib/supabase/server.ts (server context)
└─ lib/supabase/client.ts (mit company_id Prop!)
```

---

## 3️⃣ API Route Execution Dependency Chain

```
┌────────────────────────────────────────────────────────────┐
│ API ROUTE EXECUTION FLOW (z.B. POST /api/bookings)        │
└────────────────────────────────────────────────────────────┘

1️⃣ REQUEST ENTERS
   POST /api/bookings
     body: { customer_name: "Max", ... }

   ├─ Headers: { authorization: "Bearer ...", ... }
   ├─ Cookies: { sb-token: "..." }
   └─ Next.js Route Handler loaded

2️⃣ AUTHENTICATION
   ├─ import { createClient } from '@/lib/supabase/server'
   ├─ const supabase = await createClient()
   ├─ const { data: { user } } = await supabase.auth.getUser()
   │
   ├─ if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
   │
   └─ user = { id: "uuid", email: "test@test.de", ... }

3️⃣ COMPANY-ID RETRIEVAL
   ├─ const { data: profile } = await supabase
   │   .from('profiles')
   │   .select('company_id')
   │   .eq('id', user.id)
   │   .single()
   │
   ├─ if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
   │
   └─ companyId = profile.company_id

4️⃣ SUBSCRIPTION CHECK
   ├─ import { checkSubscriptionLimit } from '@/lib/tariff/access-control'
   ├─ const { data: company } = await supabase
   │   .from('companies')
   │   .select('subscription_plan, subscription_status')
   │   .eq('id', companyId)
   │   .single()
   │
   ├─ if (company.subscription_status !== 'active') {
   │   return NextResponse.json({ error: 'Subscription inactive' }, { status: 403 })
   │ }
   │
   ├─ const canCreate = await checkSubscriptionLimit('bookings', companyId)
   │
   ├─ if (!canCreate) {
   │   return NextResponse.json({ error: 'Limit reached' }, { status: 403 })
   │ }
   │
   └─ ✅ Subscription valid

5️⃣ VALIDATION
   ├─ import { z } from 'zod'
   ├─ const schema = z.object({ ... })
   ├─ const parsed = schema.parse(request.body)
   │
   ├─ if (!parsed.customer_name) {
   │   return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
   │ }
   │
   └─ ✅ Data valid

6️⃣ DATABASE INSERT
   ├─ const { data, error } = await supabase
   │   .from('bookings')
   │   .insert({
   │     ...parsed,
   │     company_id: companyId,  ← KRITISCH!
   │     status: 'pending'
   │   })
   │   .select()
   │   .single()
   │
   ├─ RLS Policy prüft:
   │   INSERT WHERE (company_id = auth.user.company_id)
   │
   ├─ if (error) {
   │   return NextResponse.json(
   │     { error: error.message },
   │     { status: 500 }
   │   )
   │ }
   │
   └─ ✅ Inserted

7️⃣ RESPONSE
   ├─ return NextResponse.json({
   │   data: data,
   │   success: true,
   │   timestamp: new Date()
   │ }, { status: 201 })
   │
   └─ ✅ 201 Created

KEY DEPENDENCIES (in order):
1. @supabase/ssr (createClient)
2. Supabase Auth (getUser)
3. profiles table (company_id lookup)
4. companies table (subscription check)
5. lib/tariff/access-control.ts (limit check)
6. zod (validation)
7. bookings table (insert)
8. RLS Policy (security)

COMMON FAILURES:
❌ Forget company_id → Data leakage
❌ Skip subscription check → Limit bypass
❌ No validation → Bad data
❌ Wrong error handling → Silent fails
```

---

## 4️⃣ Component Render Dependency Graph

```
┌──────────────────────────────────────────────────────────┐
│ REACT COMPONENT RENDER FLOW (Server → Client)           │
└──────────────────────────────────────────────────────────┘

app/dashboard/page.tsx (SERVER COMPONENT)
    │
    ├─ export const dynamic = 'force-dynamic'
    │   └─ Verhindert Caching von Auth-State
    │
    ├─ const supabase = await createClient() // Server!
    │   └─ lib/supabase/server.ts
    │
    ├─ const { data: { user } } = await supabase.auth.getUser()
    │   └─ Check if user exists, if not → redirect('/auth/login')
    │
    ├─ const { data: profile } = await supabase
    │   │ .from('profiles')
    │   │ .select('*')
    │   │ .eq('id', user.id)
    │   │ .single()
    │   └─ Get company_id, role, etc.
    │
    ├─ const { data: bookings } = await supabase
    │   │ .from('bookings')
    │   │ .select('*')
    │   │ .eq('company_id', profile.company_id) ← MULTI-TENANT!
    │   │ .limit(50)
    │   └─ Fetch only user's company bookings
    │
    └─ return <DashboardClient
        initialBookings={bookings}
        companyId={profile.company_id}
        userRole={profile.role}
       />

            ↓ Props übergeben

components/dashboard/DashboardClient.tsx (CLIENT COMPONENT)
    │
    ├─ 'use client'
    │   └─ Browser-Komponente
    │
    ├─ const supabase = createClient() // Client! (NO await)
    │   └─ lib/supabase/client.ts
    │
    ├─ const [bookings, setBookings] = useState(initialBookings)
    │   └─ UI-State verwalten
    │
    ├─ const handleCreateBooking = async (data) => {
    │   │ const { data: newBooking } = await supabase
    │   │   .from('bookings')
    │   │   .insert({
    │   │     ...data,
    │   │     company_id: companyId, ← MUSS aus Props kommen!
    │   │     status: 'pending'
    │   │   })
    │   │ setBookings([newBooking, ...bookings])
    │   │ toast.success('Created!')
    │   └─ Update UI mit neuem Booking
    │
    ├─ const [bookingsRT, setBookingsRT] = useState([])
    │ useEffect(() => {
    │   const subscription = supabase
    │     .channel(`bookings:${companyId}`)
    │     .on('postgres_changes', {
    │       event: 'INSERT',
    │       schema: 'public',
    │       table: 'bookings',
    │       filter: `company_id=eq.${companyId}`
    │     }, (payload) => {
    │       setBookingsRT(prev => [payload.new, ...prev])
    │     })
    │     .subscribe()
    │   return () => subscription.unsubscribe()
    │ }, [companyId, supabase])
    │ └─ Real-Time Updates
    │
    └─ return (
        <div>
          <BookingsTable bookings={bookings} />
          <CreateBookingForm onSubmit={handleCreateBooking} />
        </div>
       )

KEY DEPENDENCIES:
├─ export const dynamic = 'force-dynamic' (prevent caching)
├─ lib/supabase/server.ts (server auth)
├─ profiles table (get company_id)
├─ lib/supabase/client.ts (client auth)
├─ bookings table (read/write)
├─ shadcn/ui (components)
├─ React Hook Form (form handling)
├─ Zod (validation)
├─ Sonner (toasts)
├─ Tailwind CSS (styling)
└─ Real-Time Subscription (live updates)

ANTI-PATTERNS:
❌ Forget 'use client' → Hydration mismatch
❌ Fetch on client → N+1 queries
❌ Store sensitive data in state → Security risk
❌ Forget company_id in insert → Data leakage
```

---

## 5️⃣ Database RLS Policy Execution

```
┌──────────────────────────────────────────────────────────┐
│ ROW LEVEL SECURITY (RLS) POLICY EXECUTION                │
└──────────────────────────────────────────────────────────┘

Query: SELECT * FROM bookings WHERE status = 'pending'

           ↓

Supabase evaluates RLS Policy:

CREATE POLICY "Users see company bookings"
  ON bookings
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM user_companies
      WHERE user_id = auth.uid()
      AND is_active = true
    )
  )

           ↓

1. Extract auth.uid() from JWT Token (from Cookie/Header)
   └─ auth.uid() = "user-uuid-123"

2. Subquery: SELECT company_id FROM user_companies
   WHERE user_id = 'user-uuid-123' AND is_active = true
   └─ Result: company_id IN ['comp-id-1', 'comp-id-2']

3. Apply WHERE clause:
   SELECT * FROM bookings
   WHERE status = 'pending'
   AND company_id IN ['comp-id-1', 'comp-id-2']

4. Return only rows where user's company_id matches
   └─ User CANNOT see bookings from other companies

KEY DEPENDENCIES:
├─ auth.uid() (from Supabase Auth Token)
├─ user_companies table (user → company mapping)
├─ RLS enabled on bookings table
├─ Policy created correctly
└─ Token includes user claim

COMMON MISTAKES:
❌ RLS disabled → All users see all data
❌ Policy with company_id = hardcoded → Multi-tenant fails
❌ Typo in column name → Policy not applied
❌ Service Role bypasses RLS → Careful with admin queries!
```

---

## 6️⃣ Stripe Webhook Dependency Chain

```
┌──────────────────────────────────────────────────────────┐
│ STRIPE WEBHOOK FLOW (Subscription Management)           │
└──────────────────────────────────────────────────────────┘

1️⃣ USER PURCHASES SUBSCRIPTION
   ├─ Frontend: components/pricing/PricingCards.tsx
   ├─ Click "Choose Plan"
   ├─ Redirect to /api/checkout
   └─ API creates stripe.checkout.sessions.create()

2️⃣ STRIPE PROCESSES PAYMENT
   ├─ User fills payment details in Stripe UI
   ├─ Payment successful
   └─ Stripe sends webhook event

3️⃣ WEBHOOK ARRIVES AT /api/billing/webhook/route.ts
   ├─ POST /api/billing/webhook
   ├─ Body: { event_type, data, ... }
   ├─ Header: stripe-signature
   │
   └─ Verify signature:
      const event = stripe.webhooks.constructEvent(
        body,
        signature,
        STRIPE_WEBHOOK_SECRET  ← From .env.local
      )

4️⃣ SIGNATURE VALIDATION
   ├─ if (!event) {
   │   return NextResponse.json({ error: 'Invalid sig' }, { status: 401 })
   │ }
   │
   └─ ✅ Signature valid (came from Stripe!)

5️⃣ EVENT HANDLING
   ├─ if (event.type === 'checkout.session.completed') {
   │   const session = event.data.object
   │
   │   ├─ const stripeCustomerId = session.customer
   │   ├─ const companyId = session.metadata.company_id
   │   │
   │   └─ UPDATE companies
   │       SET stripe_customer_id = stripeCustomerId,
   │           stripe_subscription_id = subscription.id,
   │           subscription_status = 'active',
   │           subscription_plan = 'business'
   │       WHERE id = companyId
   │
   └─ else if (event.type === 'customer.subscription.deleted') {
       └─ UPDATE companies
           SET subscription_status = 'cancelled'
           WHERE stripe_subscription_id = subscription.id

6️⃣ CACHE REVALIDATION
   ├─ After DB update:
   ├─ revalidatePath('/dashboard')
   ├─ revalidatePath('/subscription-required')
   └─ Ensure fresh subscription status

7️⃣ RESPONSE TO STRIPE
   └─ return NextResponse.json({ received: true }, { status: 200 })
       └─ Stripe marks webhook as delivered

KEY DEPENDENCIES:
├─ stripe npm package (signature validation)
├─ STRIPE_WEBHOOK_SECRET (from .env.local)
├─ companies table (update subscription fields)
├─ Vercel/Production environment
├─ Webhook must be publicly accessible (no basic auth!)
└─ Error logging (Supabase Logs)

COMMON MISTAKES:
❌ Forgot STRIPE_WEBHOOK_SECRET → Can't validate signature
❌ No error handling → Silent webhook failures
❌ Wrong company_id mapping → Subscription for wrong company
❌ No DB retry → Webhook might fail silently
❌ Webhook not deployed → Production webhook not called
```

---

## 📊 Dependency Severity Matrix

| Dependency                   | Type           | Used By                 | Severity    | If Missing                 |
| ---------------------------- | -------------- | ----------------------- | ----------- | -------------------------- |
| middleware.ts                | Architecture   | ALL                     | 🔴 CRITICAL | App doesn't work           |
| lib/supabase/server.ts       | SDK            | API + Server Components | 🔴 CRITICAL | No server auth             |
| lib/supabase/client.ts       | SDK            | Client Components       | 🔴 CRITICAL | No client auth             |
| user_companies table         | DB             | Auth + Multi-tenant     | 🔴 CRITICAL | Multi-tenant fails         |
| profiles table               | DB             | User data               | 🟡 HIGH     | Auth incomplete            |
| companies table              | DB             | Subscription            | 🟡 HIGH     | Billing broken             |
| RLS Policies                 | Security       | Data access             | 🔴 CRITICAL | Data leakage!              |
| lib/tariff/access-control.ts | Business Logic | API Routes              | 🟡 HIGH     | Limits bypassed            |
| Stripe Webhook Secret        | Configuration  | Billing                 | 🟡 HIGH     | Subscriptions don't update |

---

_Letzte Aktualisierung: 08.12.2025_

**Status:** ✅ Complete - All Dependency Chains Documented
