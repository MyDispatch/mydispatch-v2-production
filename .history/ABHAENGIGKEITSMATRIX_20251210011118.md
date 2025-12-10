# 🔗 ABHÄNGIGKEITSMATRIX & LOGISCHE ZUSAMMENHÄNGE

**Datum:** 10. Dezember 2025 | **Komplexität:** Hoch | **Status:** Analyse

---

## 1. SYSTEMARCHITEKTUR - Visuell

```
┌───────────────────────────────────────────────────────────────┐
│                        ENDBENUTZER                             │
│                                                               │
│  Browser (my-dispatch.de)                                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌───────────────────────────────────────────────────────────────┐
│                    FRONTEND LAYER                              │
│                    (Next.js 16.0.7)                           │
├───────────────────────────────────────────────────────────────┤
│ middleware.ts                                                 │
│ ├─ Master-Account bypass: nexify.login@gmail.com             │
│ ├─ Subscription-Check: companies.subscription_status          │
│ └─ Protected Routes: /dashboard, /auftraege, etc.            │
│                                                               │
│ 40 API Routes                                                 │
│ ├─ /api/bookings/* (Buchungs-API)                            │
│ ├─ /api/ai/* (AI-Integration)                                │
│ ├─ /api/billing/* (Stripe)                                   │
│ ├─ /api/webhooks/* (Vercel, Stripe)                          │
│ └─ /api/health (Status-Check)                                │
│                                                               │
│ 181 React Components                                          │
│ ├─ Dashboard, Portals, Admin                                 │
│ └─ Chat, Maps, Forms, Tables                                 │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌───────────────────────────────────────────────────────────────┐
│              DATA & AUTHENTICATION LAYER                       │
│                   (Supabase)                                  │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  MyDispatch DB (ykfufejycdgwonrlbhzn)                        │
│  └─ 13+ Tabellen:                                            │
│     ├─ companies (Mandanten)                                 │
│     ├─ profiles (Benutzer)                                   │
│     ├─ user_companies (M:N Beziehung)                        │
│     ├─ bookings (Buchungen)                                  │
│     ├─ vehicles (Fahrzeuge)                                  │
│     ├─ drivers (Fahrer)                                      │
│     ├─ customers (Kunden)                                    │
│     ├─ shifts (Schichten)                                    │
│     ├─ invoices (Rechnungen)                                 │
│     ├─ subscription_events (Stripe Webhooks)                │
│     ├─ chat_messages (Chat-Nachrichten)                      │
│     └─ ... (weitere)                                         │
│                                                               │
│  RLS Policies: Jeden Request filtern nach company_id         │
│                                                               │
│  JWT Keys (HS256):                                           │
│  ├─ ANON_KEY: "role": "anon" (Low Privilege)                │
│  └─ SERVICE_ROLE_KEY: "role": "service_role" (Admin)         │
│                                                               │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌───────────────────────────────────────────────────────────────┐
│            INTELLIGENCE LAYER (AI PROVIDERS)                   │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  AI ROUTER (lib/ai/ai-router.ts)                             │
│  ├─ Kostenoptimiert: Gratis → Kostenpflichtig              │
│  └─ Intelligentes Fallback-Handling                          │
│       │                                                       │
│       ├─ 1. Google AI (Gemini 2.0 Flash)                    │
│       │    ├─ 1500 Requests/Tag GRATIS                       │
│       │    ├─ lib/ai/google-ai.ts (281 Zeilen)             │
│       │    └─ Key: AIzaSyCjIG7rwIFKrY0M5E0Tig_SVdfl1E1TlEs │
│       │                                                       │
│       ├─ 2. HuggingFace (DeepSeek V3, StarCoder2)          │
│       │    ├─ GRATIS mit Rate-Limits                         │
│       │    ├─ 4 Modelle mit Priority-Fallback               │
│       │    └─ Key: ⚠️ PLACEHOLDER (Muss erneuert werden)    │
│       │                                                       │
│       └─ 3. OpenAI (GPT-4o)                                  │
│            ├─ Premium: $0.03/$0.06 pro 1K tokens            │
│            ├─ Assistant: asst_q9v3fPTIvfACHNx04aJDS2PB      │
│            ├─ Vector Store: vs_69382330fae481919429750c2fa90 │
│            └─ 3 API Keys konfiguriert                        │
│                                                               │
│  Cloudflare AI Gateway (für Rate-Limiting & Caching)        │
│  └─ Key: vck_6o9Uo7apryD9ulOUA2sSwA4rnWDavnt96qH1JPWJbi4 │
│                                                               │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌───────────────────────────────────────────────────────────────┐
│          ORCHESTRATION LAYER (NEXIFYAI MASTER IQ)              │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  Master IQ (twkdrljfjkbypyhdnhyw) - Separates Projekt       │
│  └─ 🚨 KRITISCH: Keys sind FALSCH (siehe Befunde)           │
│                                                               │
│  Agent Registry (13 Agenten)                                 │
│  ├─ Orchestrator (Level 0)                                   │
│  ├─ Autonomous-Developer (Level 1)                           │
│  ├─ Decision-Maker (Level 2)                                 │
│  ├─ QA (Level 2)                                             │
│  ├─ Maintenance (Level 3)                                    │
│  └─ ... (weitere)                                            │
│                                                               │
│  Task Pipeline                                               │
│  ├─ IST_ANALYSIS → Datensammlung                            │
│  ├─ DATA_COLLECTION → Kontext aufbauen                      │
│  ├─ REFLECTION → Analyse                                     │
│  ├─ DEPENDENCIES → Abhängigkeits-Map                        │
│  ├─ PLANNING → Strategieentwicklung                         │
│  └─ DOCUMENTATION → Ausgabe                                 │
│                                                               │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌───────────────────────────────────────────────────────────────┐
│             DEPLOYMENT & OPERATIONS LAYER                      │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  GitHub (Quellcode)                                          │
│  └─ Branch: main                                             │
│     └─ Commit: bc0457b (Google AI + AI Router)              │
│                                                               │
│  GitHub Actions (CI/CD Pipeline)                             │
│  ├─ Stage 1: Validate (lint, type-check, build)            │
│  ├─ Stage 2: Deploy Preview (Feature-Branches)              │
│  ├─ Stage 3: Deploy Production (main → Vercel)              │
│  ├─ Stage 4: Smoke Tests (curl /api/health)                │
│  └─ Stage 5: GitHub Deployments (Tracking)                 │
│                                                               │
│  Vercel (2 Projekte)                                         │
│  ├─ Projekt 1: NeXifyAI Assistant                            │
│  │  ├─ Project-ID: prj_nxuo9HGneW1pkRbitWcsmyGJwkC2        │
│  │  ├─ Domain: my-dispatch.de (Production)                  │
│  │  ├─ Auto-Deploy: main → Production                       │
│  │  ├─ Cron Jobs: 6 konfiguriert                            │
│  │  └─ Analytics: Vercel Dashboard                          │
│  │                                                            │
│  │  └─ Health Check: https://my-dispatch.de/api/health     │
│  │     ├─ database: healthy                                  │
│  │     ├─ environment: healthy                               │
│  │     └─ stripe: healthy (test mode)                        │
│  │                                                            │
│  └─ Projekt 2: Vercel AI Gateway Demo                        │
│     ├─ Project-ID: prj_yPnb9gGrH8eIPnX6IXMznkStcJHH        │
│     ├─ Domain: vercel-ai-gateway-demo-seven-beta.vercel.app │
│     ├─ Deployment: 46m ago (10.12.2025)                     │
│     └─ Purpose: AI Gateway Testing/Orchestration            │
│                                                               │
│  Webhooks                                                     │
│  ├─ /api/webhooks/vercel (Deployment Events)                │
│  ├─ /api/webhooks/stripe (Payment Events)                   │
│  └─ GitHub SSH Key: SHA256:6pMPWytOiytJ3yNLhVr7OBx5OEh...  │
│                                                               │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌───────────────────────────────────────────────────────────────┐
│            EXTERNAL SERVICES & INTEGRATIONS                    │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  Stripe (Payment Processing)                                 │
│  ├─ Mode: Test (Lokal) + Live (Vercel)                      │
│  ├─ Publishable Key: pk_test_... (Test) / pk_live_...      │
│  ├─ Secret Key: sk_test_... (Test) / sk_live_...           │
│  ├─ Webhook Secret: mbDmy0nOH2HjaK53lHX2gvLM                │
│  ├─ Billing Portal: bpc_1RxQ0jLX5M8TT990YlRPctFy           │
│  └─ 5 Price IDs (Starter/Business, Monthly/Yearly)          │
│                                                               │
│  WebRTC (Video Calls)                                         │
│  ├─ STUN Servers: stun.l.google.com (Google, GRATIS)       │
│  ├─ TURN Server: openrelay.metered.ca (GRATIS, Limited)    │
│  ├─ Max Participants: 10                                     │
│  └─ Session Timeout: 3600s (1 Stunde)                       │
│                                                               │
│  Email Service (Resend)                                      │
│  └─ Edge Function: supabase/functions/email/send            │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

---

## 2. DATENFLUSS - REQUEST BEISPIEL

```
User loggt sich ein unter my-dispatch.de
    │
    ▼
Browser: POST /auth/login
    │
    ▼
Next.js: app/auth/login/route.ts
├─ Supabase Auth: signInWithPassword()
│  │
│  ▼
│  Supabase Returns: JWT Token + User
│   └─ JWT Claims:
│      ├─ sub: user_id
│      ├─ aud: authenticated
│      ├─ role: authenticated
│      ├─ email: user@company.de
│      └─ exp: 2 years from now
│
├─ Database Query: SELECT company_id FROM profiles WHERE id = user_id
│  (Damit wir die company_id kennen)
│
▼
Redirect: /dashboard
│
▼
Next.js: app/(dashboard)/dashboard/page.tsx (Server Component)
├─ export const dynamic = 'force-dynamic'  ← IMPORTANT!
├─ const supabase = await createClient()   ← Server-side
│
├─ Database Query:
│  SELECT * FROM bookings
│  WHERE company_id = $1
│  AND updated_at > NOW() - INTERVAL '7 days'
│  └─ RLS Policy checked:
│     ├─ SELECT: company_id IN (users' companies)
│     ├─ ✅ PASS: User hat Zugriff
│     └─ Data returned filtered!
│
▼
Dashboard rendered with data
│
▼
User klickt auf "AI Chat"
│
▼
Client Component: ChatWidget.tsx
├─ POST /api/chat
│  │
│  ▼
│  API Handler: app/api/chat/route.ts
│  ├─ Auth Check: User logged in? ✅
│  ├─ Company-ID Validation: Request.body.company_id = profile.company_id ✅
│  ├─ AI Router Decision:
│  │  ├─ Task: 'chat'
│  │  ├─ Google AI Quota: 1500 - X used = remaining
│  │  ├─ Decision: Use Google AI (kostenlos)
│  │  │  OR
│  │  │  Use HuggingFace (kostenlos)
│  │  │  OR
│  │  │  Use OpenAI (bezahlt, Fallback)
│  │  │
│  │  ▼
│  │  lib/ai/ai-router.ts: aiRouter.send(request)
│  │  │
│  │  ├─ Option 1: Google AI
│  │  │  └─ fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent')
│  │  │     └─ Key: AIzaSyCjIG7rwIFKrY0M5E0Tig_SVdfl1E1TlEs
│  │  │        └─ Response: AI-generated text
│  │  │
│  │  ├─ Option 2: HuggingFace
│  │  │  └─ fetch('https://api-inference.huggingface.co/models/...')
│  │  │     └─ Key: hf_... (PLACEHOLDER!)
│  │  │        └─ Response: AI-generated text
│  │  │
│  │  └─ Option 3: OpenAI
│  │     └─ fetch('https://api.openai.com/v1/chat/completions')
│  │        └─ Key: sk-proj-...
│  │           └─ Response: AI-generated text
│
│  ├─ Save to Database (if needed):
│  │  INSERT INTO chat_messages (user_id, company_id, message, response)
│  │  └─ RLS: company_id automatically set from profile
│
│  ▼
│  Return Response to Frontend
│
▼
ChatWidget.tsx: Display AI response
```

---

## 3. KONFIGURATION DEPENDENCY TREE

```
.env.local (Lokal)
│
├─ Supabase (MyDispatch)
│  ├─ NEXT_PUBLIC_SUPABASE_URL = https://ykfufejycdgwonrlbhzn.supabase.co
│  ├─ NEXT_PUBLIC_SUPABASE_ANON_KEY = JWT(ref: ykfufejycdgwonrlbhzn)
│  └─ SUPABASE_SERVICE_ROLE_KEY = JWT(role: service_role)
│
├─ Supabase (Master IQ) 🚨 FEHLER!
│  ├─ NEXIFYAI_MASTER_SUPABASE_URL = https://twkdrljfjkbypyhdnhyw.supabase.co
│  ├─ NEXIFYAI_MASTER_SUPABASE_ANON_KEY = JWT(ref: ykfufejycdgwonrlbhzn) ❌
│  │  └─ Sollte sein: JWT(ref: twkdrljfjkbypyhdnhyw) ✅
│  └─ NEXIFYAI_MASTER_SUPABASE_SERVICE_KEY = JWT(ref: ykfufejycdgwonrlbhzn) ❌
│     └─ Sollte sein: JWT(ref: twkdrljfjkbypyhdnhyw) ✅
│
├─ OpenAI
│  ├─ OPENAI_API_KEY = sk-proj-...
│  ├─ OPENAI_SERVICE_KEY = sk-svcacct-...
│  ├─ OPENAI_ADMIN_KEY = sk-admin-...
│  ├─ NEXIFYAI_ASSISTANT_ID = asst_q9v3fPTIvfACHNx04aJDS2PB
│  ├─ NEXIFYAI_VECTOR_STORE_ID = vs_69382330fae481919429750c2fa90e4c
│  ├─ NEXIFYAI_PROJECT_ID = proj_FeQSUpe4jJmFVV0G3YFp6cwg
│  └─ NEXIFYAI_ORG_ID = org-kk1ld7YE4t09C9fLQSCOkJWZ
│
├─ Google AI
│  └─ GOOGLE_AI_API_KEY = AIzaSyCjIG7rwIFKrY0M5E0Tig_SVdfl1E1TlEs
│
├─ HuggingFace
│  └─ HUGGINGFACE_API_KEY = hf_... (PLACEHOLDER!)
│
├─ Stripe (Test lokales, Live in Vercel)
│  ├─ NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = pk_test_...
│  ├─ STRIPE_SECRET_KEY = sk_test_...
│  ├─ STRIPE_WEBHOOK_SECRET = whsec_...
│  └─ NEXT_PUBLIC_STRIPE_BILLING_PORTAL_ID = bpc_1RxQ0jLX5M8TT990YlRPctFy
│
├─ Cloudflare
│  └─ CLOUDFLARE_AI_GATEWAY_KEY = vck_6o9Uo7apryD9ulOUA2sSwA4rnWDavnt96qH1JPWJbi4LyXtc5R0Itg1v
│
├─ Vercel
│  ├─ NEXIFYAI_VERCEL_PROJECT_ID = prj_nxuo9HGneW1pkRbitWcsmyGJwkC2
│  ├─ NEXIFYAI_GATEWAY_PROJECT_ID = prj_yPnb9gGrH8eIPnX6IXMznkStcJHH
│  ├─ NEXIFYAI_GATEWAY_DOMAIN = vercel-ai-gateway-demo-seven-beta.vercel.app
│  └─ NEXIFYAI_VERCEL_TOKEN = DidHRk8zixaEVAvvHGQrdV5f
│
├─ Application
│  ├─ NEXT_PUBLIC_APP_URL = https://my-dispatch.de
│  ├─ NODE_ENV = production
│  └─ NEXT_PUBLIC_ENVIRONMENT = production
│
└─ Feature Flags
   ├─ NEXT_PUBLIC_ENABLE_AI_CHAT = true
   ├─ NEXT_PUBLIC_ENABLE_REAL_TIME = true
   ├─ NEXT_PUBLIC_ENABLE_VIDEO_CALLS = true
   └─ NEXT_PUBLIC_ENABLE_SCREEN_SHARE = true
```

---

## 4. FEHLER-KASKADEN (Was passiert, wenn...)

### Szenario 1: HuggingFace API Key ist Placeholder

```
User startet AI Chat
    ▼
AI Router: Task = 'chat'
├─ Google Quota Check: OK (1500/Tag verfügbar)
├─ Aber: Entscheidungs-Logik sagt "HuggingFace"
    ▼
huggingFaceClient.generate(prompt, 'chat', ...)
    ▼
fetch('https://api-inference.huggingface.co/...')
└─ Header: Authorization: Bearer hf_placeholder...
    ▼
❌ 401 Unauthorized: Invalid API Key
    ▼
Fallback zu OpenAI
├─ fetch('https://api.openai.com/...')
│  └─ Header: Authorization: Bearer sk-proj-...
│     ▼
│     ✅ Works (aber KOSTET Geld!)
    ▼
Response zu User
```

### Szenario 2: Master IQ Keys sind falsch

```
/api/ai/nexifyai/master POST
    ▼
initializeMasterIQ()
    ▼
createMasterServiceClient()
├─ URL: https://twkdrljfjkbypyhdnhyw.supabase.co ✓
├─ Service Key: JWT(ref: ykfufejycdgwonrlbhzn) ✗
    ▼
MasterAgents.list()
    ▼
SELECT * FROM master_agents WHERE ...
    ▼
❌ "relation 'public.master_agents' does not exist"
   (Weil wir in der FALSCHEN Datenbank sind!)
    ▼
master-orchestrator.ts Error
    ▼
API returns: 500 Internal Server Error
```

### Szenario 3: Stripe Live Keys nicht in Vercel

```
Produktion: User versucht zu zahlen
    ▼
POST /api/billing/checkout
    ▼
stripe.checkout.sessions.create({
  line_items: [...],
  payment_method_types: ['card'],
})
    ▼
stripe: Unauthorized (Test Key in Production!)
    ▼
❌ Payment fails
    ▼
User can't upgrade subscription
```

---

## 5. DEPENDENCIES CRITICAL PATH

```
Für vollständige Funktion NOTWENDIG:

TIER 1 (KRITISCH - Ohne geht nichts)
├─ Supabase MyDispatch (ykfufejycdgwonrlbhzn)
│  └─ Anon Key + Service Role Key
├─ GitHub (Quellcode)
│  └─ Main Branch accessible
└─ Vercel Deployment
   └─ Auto-Deploy funktioniert

TIER 2 (WICHTIG - Einige Features fail)
├─ Stripe Test Keys (Lokal)
├─ Google AI Key
└─ OpenAI Keys (mindestens 1 von 3)

TIER 3 (OPTIONAL - Features degraded)
├─ HuggingFace Key
├─ Master IQ Projekt (twkdrljfjkbypyhdnhyw)
└─ WebRTC Servers (STUN/TURN)
```

---

**Erstellt:** 10. Dezember 2025 | **Status:** Analyse Complete | **Action Required:** Ja
