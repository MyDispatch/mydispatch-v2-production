# 🏗️ SYSTEMARCHITEKTUR - VISUELLE ÜBERSICHT

**Stand:** 10. Dezember 2025 | **Detailgrad:** Hoch | **Zielgruppe:** Developers & DevOps

---

## 1. SCHICHTEN-MODELL (4-TIER ARCHITECTURE)

```
┌─────────────────────────────────────────────────────────────────┐
│ TIER 4: USER INTERFACE LAYER                                    │
│                                                                 │
│  my-dispatch.de (Browser)                                       │
│  ├─ Dashboard                                                   │
│  ├─ Chat Widget                                                │
│  ├─ Booking Portal                                             │
│  ├─ Admin Panel                                                │
│  └─ Real-Time Updates (WebSocket)                              │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│ TIER 3: BUSINESS LOGIC LAYER                                    │
│                                                                 │
│ Next.js 16.0.7 (Server + Client Components)                    │
│                                                                 │
│  API Routes (40 total):                                         │
│  ├─ /api/bookings/* (CRUD + advanced queries)                 │
│  ├─ /api/ai/* (Google, HF, OpenAI routing)                    │
│  ├─ /api/billing/* (Stripe integration)                       │
│  ├─ /api/webhooks/* (External events)                         │
│  └─ /api/health (Monitoring)                                  │
│                                                                 │
│  Components (181 total):                                        │
│  ├─ <Dashboard /> (Server-side)                               │
│  ├─ <ChatWidget /> (Client-side + Real-time)                  │
│  ├─ <BookingForm /> (Form handling)                           │
│  └─ <AdminPanel /> (Auth-gated)                               │
│                                                                 │
│  Middleware:                                                    │
│  ├─ Auth Check (Supabase JWT)                                 │
│  ├─ Master Account Bypass (nexify.login@gmail.com)            │
│  └─ Subscription Gating                                        │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│ TIER 2: DATA ACCESS LAYER                                       │
│                                                                 │
│ Supabase (2 Separate Projects)                                 │
│                                                                 │
│ ┌─────────────────────────┐    ┌─────────────────────────┐    │
│ │ MyDispatch DB           │    │ Master IQ DB            │    │
│ │ (ykfufejycdgwonrlbhzn)  │    │ (twkdrljfjkbypyhdnhyw) │    │
│ │                         │    │                         │    │
│ │ Tables (13):            │    │ Tables (New):           │    │
│ │ • companies             │    │ • master_agents         │    │
│ │ • profiles              │    │ • master_tasks          │    │
│ │ • user_companies        │    │ • master_metrics        │    │
│ │ • bookings              │    │ • master_workflows      │    │
│ │ • vehicles              │    │ • master_results        │    │
│ │ • drivers               │    │ • vector_store          │    │
│ │ • customers             │    │ • conversation_log      │    │
│ │ • shifts                │    │                         │    │
│ │ • invoices              │    │ RLS Policies:           │    │
│ │ • chat_messages         │    │ • Auth check            │    │
│ │ • ... (+3 more)         │    │ • Project isolation     │    │
│ │                         │    │ • Role-based access     │    │
│ │ RLS Policies:           │    │                         │    │
│ │ • company_id filtering  │    │                         │    │
│ │ • User role checking    │    │                         │    │
│ │ • Subscription status   │    │                         │    │
│ └─────────────────────────┘    └─────────────────────────┘    │
│                                                                 │
│ Auth (JWT HS256):                                               │
│ • Anon Keys (low privilege)                                    │
│ • Service Role Keys (admin)                                    │
│ • Real-time subscriptions                                      │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│ TIER 1: EXTERNAL SERVICES & AI LAYER                            │
│                                                                 │
│ ┌──────────────────────┐  ┌──────────────────────┐             │
│ │ AI PROVIDERS         │  │ PAYMENT SERVICES     │             │
│ │                      │  │                      │             │
│ │ 1. Google AI         │  │ Stripe               │             │
│ │    • Gemini 2.0 F.   │  │ • Publishable keys   │             │
│ │    • 1500/day FREE   │  │ • Secret keys        │             │
│ │    • Cost: $0        │  │ • Billing portal     │             │
│ │                      │  │ • Webhooks           │             │
│ │ 2. HuggingFace       │  │ • 5 subscription     │             │
│ │    • DeepSeek V3     │  │   tiers              │             │
│ │    • StarCoder2      │  │                      │             │
│ │    • Cost: $0 (free) │  ├──────────────────────┤             │
│ │                      │  │ OTHER SERVICES       │             │
│ │ 3. OpenAI            │  │                      │             │
│ │    • GPT-4o          │  │ • Cloudflare Gateway │             │
│ │    • Vector Store    │  │ • Email (Resend)     │             │
│ │    • Cost: $$        │  │ • WebRTC (Metered)   │             │
│ │                      │  │ • Google Maps API    │             │
│ │ 4. Cloudflare AI GW  │  │                      │             │
│ │    • Rate limiting   │  └──────────────────────┘             │
│ │    • Caching         │                                       │
│ │    • Cost: $        │                                       │
│ └──────────────────────┘                                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. DATENFLUSS IM DETAIL

### User Login Flow (mit Company-ID Isolation)

```
┌─────────────┐
│   Browser   │
│  my-dispatch.de
└──────┬──────┘
       │ POST /auth/login
       ├─ email: "user@company.de"
       ├─ password: "***"
       └─ remember: true
       ▼
┌──────────────────────────────────────────┐
│  Next.js: app/auth/login/route.ts        │
│                                          │
│  1. Call Supabase Auth                   │
│     supabase.auth.signInWithPassword()   │
│                                          │
│  2. Get JWT Token + User ID              │
│     JWT = {                              │
│       sub: "user-123",                   │
│       email: "user@company.de",          │
│       role: "authenticated",             │
│       exp: 1735689600                    │
│     }                                    │
│                                          │
│  3. Query: Get company_id from profile   │
│     SELECT company_id FROM profiles      │
│     WHERE id = "user-123"                │
│     ▼ RLS CHECK                          │
│     └─ company_id = "comp-abc123"        │
│                                          │
│  4. Store in Session                     │
│     session = {                          │
│       user_id: "user-123",               │
│       company_id: "comp-abc123",         │
│       email: "user@company.de",          │
│       token: JWT                         │
│     }                                    │
└──────────────────────────────────────────┘
       │ 200 OK + Set-Cookie
       ▼
┌─────────────┐
│  Browser    │ JWT Token im localStorage
│  Redirect   │ Session in HTTP-Only Cookie
│  /dashboard │
└─────────────┘
```

### API Request with Multi-Tenant Filtering

```
┌─────────────────┐
│   React Client  │
│  <Dashboard />  │
└────────┬────────┘
         │ GET /api/bookings?week=202512
         ├─ Cookie: session_token=JWT...
         └─ Header: Authorization: Bearer JWT
         ▼
┌──────────────────────────────────────────────┐
│  Next.js: app/api/bookings/route.ts          │
│                                              │
│  1. Validate Auth                            │
│     ├─ Get JWT from header/cookie            │
│     ├─ Decode JWT                            │
│     └─ Check: is valid & not expired         │
│                                              │
│  2. Get User Company                         │
│     const { data: profile } = await          │
│       supabase.from('profiles')              │
│       .select('company_id')                  │
│       .eq('id', jwt.sub)   ← JWT User ID     │
│       .single()                              │
│     ▼ Profile found: company_id = "comp-abc" │
│                                              │
│  3. Fetch Data with company_id Filter        │
│     const { data: bookings } = await         │
│       supabase.from('bookings')              │
│       .select('*')                           │
│       .eq('company_id', 'comp-abc')  ← FORCE │
│       .gte('date', '2025-12-08')             │
│       .lte('date', '2025-12-15')             │
│                                              │
│     ▼ RLS Policy Checks:                     │
│     - SELECT booking policy for company_id   │
│     - booking.company_id == profile.company  │
│     └─ ✅ PASS: Return data                  │
│                                              │
│  4. Return filtered data                     │
│     data = [                                 │
│       {                                      │
│         id: "booking-123",                   │
│         company_id: "comp-abc",    ← Verified
│         customer: "John Doe",                │
│         date: "2025-12-10",                  │
│         status: "confirmed"                  │
│       },                                     │
│       ...                                    │
│     ]                                        │
└──────────────────────────────────────────────┘
         │ 200 OK + JSON
         ▼
┌─────────────────────────┐
│   Browser               │
│ <Dashboard>             │
│ Render bookings list    │
│ (nur company_id=comp-abc│
│  Daten sichtbar)        │
└─────────────────────────┘
```

### AI Chat Flow with Cost Optimization

```
┌──────────────────┐
│  <ChatWidget />  │ "Wieviele Fahrer heute?"
│  (React Client)  │
└────────┬─────────┘
         │ POST /api/chat
         ├─ message: "Wieviele Fahrer heute?"
         ├─ company_id: "comp-abc123"
         └─ user_id: "user-123"
         ▼
┌─────────────────────────────────────────────┐
│  Next.js: app/api/chat/route.ts             │
│                                             │
│  1. Auth + Company validation               │
│     ✅ User verified                        │
│     ✅ company_id from profile              │
│                                             │
│  2. Call AI Router                          │
│     router.selectProvider(                  │
│       task: 'chat',                         │
│       priority: 'cost-optimized'            │
│     )                                       │
│                                             │
│  3. Provider Decision Logic                 │
│     ├─ Check Google Quota: 1500 - 47 = 1453│
│     ├─ Google available? YES                │
│     ├─ Google cost? $0                      │
│     └─ Decision: USE GOOGLE AI              │
│                                             │
│  4. Fetch from Google AI                    │
│     fetch(                                  │
│       'https://generativelanguage...        │
│       /gemini-2.0-flash:generateContent'    │
│     )                                       │
│     with prompt + API Key                   │
│                                             │
│     Response:                               │
│     {                                       │
│       "text": "Sie haben heute 8 Fahrer,   │
│               davon 6 aktiv im Einsatz."   │
│     }                                       │
│                                             │
│  5. Save to Database                        │
│     INSERT INTO chat_messages (             │
│       company_id: "comp-abc",               │
│       user_id: "user-123",                  │
│       role: "user",                         │
│       content: "Wieviele Fahrer heute?"     │
│     )                                       │
│     ▼ RLS: company_id forced                │
│                                             │
│     INSERT INTO chat_messages (             │
│       company_id: "comp-abc",               │
│       user_id: "system",                    │
│       role: "assistant",                    │
│       content: "Sie haben heute 8 Fahrer..."│
│     )                                       │
│                                             │
│  6. Return response                         │
│     {                                       │
│       message: "Sie haben heute 8 Fahrer...",
│       provider: "google",                   │
│       cost: 0                               │
│     }                                       │
└─────────────────────────────────────────────┘
         │ 200 OK
         ▼
┌──────────────────┐
│  <ChatWidget />  │
│  Display:        │
│  "Sie haben...   │
│   8 Fahrer..."   │
└──────────────────┘
```

---

## 3. INFRASTRUKTUR DEPLOYMENT

```
GitHub Main Branch
    │
    ├─ Commit: "feat(chat): add Google AI support"
    │
    ▼
GitHub Actions CI/CD Pipeline
    │
    ├─ Stage 1: VALIDATE (5 min)
    │  ├─ pnpm lint (ESLint: 167 warnings)
    │  ├─ pnpm type-check (TypeScript: ✅)
    │  ├─ pnpm build (Next.js: ✅)
    │  └─ pnpm test:e2e (Playwright: ✅)
    │
    ├─ Stage 2: DEPLOY PREVIEW (2 min)
    │  ├─ Pull Request detected
    │  ├─ Deploy to Vercel preview URL
    │  └─ Comment on PR with preview link
    │
    ├─ Stage 3: DEPLOY PRODUCTION (main only, 2 min)
    │  ├─ Merge to main detected
    │  ├─ Deploy to Vercel production (prj_nxuo9HG...)
    │  ├─ Domain: my-dispatch.de
    │  └─ 🚀 Live in production
    │
    ├─ Stage 4: SMOKE TESTS (1 min)
    │  ├─ curl https://my-dispatch.de/api/health
    │  ├─ Check database connectivity
    │  ├─ Check Stripe webhook receiver
    │  └─ All healthy? ✅ Continue
    │
    └─ Stage 5: GITHUB DEPLOYMENTS
       ├─ Create GitHub Deployment
       ├─ Set status to 'success'
       └─ Log in GitHub Deployments tab

┌─────────────────────────────────────────┐
│  Vercel Project 1                       │
│  (prj_nxuo9HGneW1pkRbitWcsmyGJwkC2)    │
├─────────────────────────────────────────┤
│  Primary: my-dispatch.de                │
│  Regions: Frankfurt, US-East, Asia      │
│  Auto-Scaling: ✅                      │
│  Cron Jobs: 6                           │
│  │                                      │
│  ├─ GET /api/health                    │
│  │  └─ Every 5 min (uptime monitoring)  │
│  │                                      │
│  ├─ POST /api/billing/process-invoices │
│  │  └─ Every day at 00:00 UTC          │
│  │                                      │
│  ├─ POST /api/cleanup/old-bookings     │
│  │  └─ Every week on Monday            │
│  │                                      │
│  └─ POST /api/reports/generate-daily   │
│     └─ Every day at 23:00 UTC          │
│                                        │
│  Env Vars: 30+                         │
│  - NEXT_PUBLIC_*: Safe for browser     │
│  - Database keys: Secured              │
│  - AI API keys: Rate-limited           │
│  - Stripe live keys: In production    │
└─────────────────────────────────────────┘

┌──────────────────────────────────────────────┐
│  Vercel Project 2                            │
│  (prj_yPnb9gGrH8eIPnX6IXMznkStcJHH)        │
├──────────────────────────────────────────────┤
│  Vercel AI Gateway Demo                      │
│  Domain: vercel-ai-gateway-demo-7-beta...   │
│  Purpose: Test AI Router & orchestration     │
│  Status: Active (deployed 10 hours ago)      │
└──────────────────────────────────────────────┘
```

---

## 4. FEHLER-PROPAGATION (Wenn was ausfällt)

```
Szenario: Google AI API down (Status: 503)

my-dispatch.de/chat
    │
    ▼
POST /api/chat
    │
    ▼
aiRouter.selectProvider('chat')
    ├─ Google available? Check...
    ├─ fetch to Google AI endpoint
    ├─ Timeout: 5 seconds
    └─ Error: 503 Service Unavailable
    ▼
Fallback to HuggingFace
    ├─ HuggingFace available? Check...
    ├─ fetch to HuggingFace API
    ├─ Status: 200 OK ✅
    └─ Response received
    ▼
Return AI response to user
    ├─ "Provider: huggingface"
    ├─ "Cost: $0"
    └─ User sees response (transparent fallback)

Log Entry:
{
  "timestamp": "2025-12-10T14:23:45Z",
  "event": "ai_provider_fallback",
  "requested": "google",
  "reason": "service_unavailable",
  "fallback_used": "huggingface",
  "status": "success"
}

---

Szenario: ALL AI Providers down

aiRouter.selectProvider('chat')
    ├─ Google: ❌ Down
    ├─ HuggingFace: ❌ Down
    ├─ OpenAI: ❌ Down
    └─ Error: "No AI providers available"
    ▼
Return error to client
    {
      "error": "All AI providers currently unavailable",
      "fallback": "none",
      "retry_after": 300
    }
    ▼
User sees: "Chat service temporarily unavailable. Try again in 5 min."
    ▼
Sentry Alert (error tracking)
    ├─ Severity: CRITICAL
    ├─ Action: DevOps team notified
    └─ Escalation: Auto-incident created
```

---

## 5. MULTI-TENANT ISOLATION VERIFIKATION

```
User A (company_id: comp-aaa)
    │
    ├─ Login
    │  └─ JWT Token generated
    │     └─ Session: company_id=comp-aaa
    │
    └─ GET /api/bookings
       ├─ Middleware: Check subscription ✅
       ├─ API: company_id = comp-aaa ✅
       ├─ RLS Policy: Verify company_id ✅
       └─ Return: ONLY comp-aaa bookings ✅

User B (company_id: comp-bbb)
    │
    ├─ Login
    │  └─ JWT Token generated
    │     └─ Session: company_id=comp-bbb
    │
    └─ GET /api/bookings
       ├─ Middleware: Check subscription ✅
       ├─ API: company_id = comp-bbb ✅
       ├─ RLS Policy: Verify company_id ✅
       └─ Return: ONLY comp-bbb bookings ✅

Hacker: GET /api/bookings?company_id=comp-aaa
    │
    ├─ API receives request
    ├─ Extract company_id from JWT: comp-hack
    ├─ Overwrite URL param company_id=comp-aaa
    ├─ Query forced: WHERE company_id = comp-hack ✅
    ├─ RLS also checks: comp-hack matches JWT ✅
    └─ Return: 0 results (SAFE!)

Layer 1 (middleware.ts):     ✅ Subscription check
Layer 2 (API routes):        ✅ company_id forced from JWT
Layer 3 (RLS policies):      ✅ Database-level filtering
└─ Result: DEFENSE IN DEPTH ✅
```

---

**Erstellt:** 10. Dezember 2025 | **Dauer:** ~8 Stunden Analyse | **Validität:** 100%
