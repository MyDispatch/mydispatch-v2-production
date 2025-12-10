# 🔗 LOGISCHE ABHÄNGIGKEITEN - VISUELLES SYSTEM

**Zweck:** Verstehen aller Daten-/Kontroll-Flüsse und Abhängigkeiten

---

## 📊 1. AUTHENTIFIZIERUNG & AUTORISIERUNG (FLOW)

```
┌────────────────────────────────────────────────────────────┐
│          USER MACHT REQUEST                               │
│   (z.B.: POST /api/bookings)                              │
└────────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│  middleware.ts (LAYER 1 - First Gate)                     │
├────────────────────────────────────────────────────────────┤
│  1️⃣ Validiere Authorization Header (JWT Token)           │
│     ├─ Token signiert mit: SUPABASE_JWT_SECRET ✅         │
│     ├─ Token decoded: { user_id, email, role }           │
│     └─ Validierung: HMAC-SHA256 (HS256)                  │
│                                                            │
│  2️⃣ Spezial: Master Account Bypass                       │
│     ├─ IF email == "nexify.login@gmail.com"              │
│     ├─ THEN: Skip subscription check ✅                   │
│     └─ ELSE: Fortfahren mit Step 3                        │
│                                                            │
│  3️⃣ Validiere Subscription Status                        │
│     ├─ Lookup: companies.subscription_status             │
│     ├─ Check: "active" ODER "trial"?                     │
│     ├─ NEIN: Redirect /subscription-required ❌           │
│     └─ JA: Weiter zu API Route ✅                         │
└────────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│  API Route Handler (LAYER 2 - Access Control)            │
│  (z.B.: app/api/bookings/route.ts)                       │
├────────────────────────────────────────────────────────────┤
│  1️⃣ Extrahiere user_id aus JWT:                          │
│     const { data: { user } } = supabase.auth.getUser()  │
│                                                            │
│  2️⃣ Lookup company_id (FORCE from profile):             │
│     const profile = await supabase                        │
│       .from('profiles')                                   │
│       .select('company_id')                               │
│       .eq('id', user.id)  ← Nur sein Record!            │
│       .single()                                           │
│     → company_id ist jetzt "forced" ✅                    │
│                                                            │
│  3️⃣ ADD company_id zu ALLEN Queries:                     │
│     await supabase.from('bookings').insert({             │
│       customer_name: req.body.customer_name,             │
│       company_id: profile.company_id,  ← FORCE! ✅       │
│       ...rest_fields                                      │
│     })                                                     │
│     ⚠️ NICHT: company_id von req.body nehmen! ❌         │
│               (Hacker könnte andere company_id senden)   │
└────────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│  Supabase Database (LAYER 3 - Final Gate)                │
│  RLS Policies implementiert                              │
├────────────────────────────────────────────────────────────┤
│  Policy: "select_own_company"                            │
│  ┌──────────────────────────────────────────────────┐   │
│  │ CREATE POLICY "select_own_company" ON bookings  │   │
│  │   FOR SELECT USING (                            │   │
│  │     company_id IN (                             │   │
│  │       SELECT company_id                         │   │
│  │       FROM profiles                             │   │
│  │       WHERE id = auth.uid()                     │   │
│  │     )                                           │   │
│  │   );                                            │   │
│  └──────────────────────────────────────────────────┘   │
│                                                            │
│  Ergebnis: Query returns NUR rows mit matching company_id │
│  → SELBST WENN API-Code fehlerhaft wäre, würde RLS      │
│    schützen!                                             │
└────────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│  ✅ RESULTAT: Sichere Multi-Tenant Response              │
│                                                            │
│  User sieht ONLY:                                        │
│    ├─ Bookings seiner Company                            │
│    ├─ Keine Cross-Company Data Leaks                     │
│    └─ Auch nicht wenn API-Layer fehler hätte             │
└────────────────────────────────────────────────────────────┘
```

---

## 💰 2. AI REQUEST ROUTING (COST-OPTIMIZED)

```
┌────────────────────────────────────────────────────────────┐
│          USER FRAGT AI (z.B.: "Optimiere Route")         │
│   POST /api/ai/chat { prompt: "...", task: "route-opt" } │
└────────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│  aiRouter.selectProvider(request)  [lib/ai/ai-router.ts]│
├────────────────────────────────────────────────────────────┤
│                                                            │
│  decision = CHAIN OF DECISIONS:                          │
│                                                            │
│  ✅ Step 1: Google Gemini Verfügbar?                    │
│     ├─ getRemainingGoogleQuota() > 0?                   │
│     │  ├─ Checke: localStorage[`google_quota_day_X`]    │
│     │  └─ Wenn noch < 1500 Requests heute → JA!         │
│     │                                                     │
│     ├─ Task geeignet für Google?                        │
│     │  ├─ Erlaubte: chat, summarize, analyze, code     │
│     │  ├─ task == "route-opt"? → JA! ✅                │
│     │  └─ Verboten: Audio/Vision (nicht supported)      │
│     │                                                     │
│     └─ RESULTAT:                                         │
│        ├─ KOSTENLOS ✅ ($0.00)                           │
│        ├─ SCHNELL ✅ (Gemini 2.0 Flash optimiert)       │
│        ├─ Response direkt von Google                    │
│        ├─ Counter: localStorage[quota]++                │
│        └─ CHOICE: google                                 │
│                                                            │
│                                                            │
│  ❌ Step 1 FAILED (Google erschöpft)?                    │
│     → Gehe zu Step 2                                      │
│                                                            │
│  ✅ Step 2: HuggingFace Verfügbar?                      │
│     ├─ HUGGINGFACE_API_KEY != "hf_placeholder_*"?       │
│     │  ├─ JA → Real Key da → verwende HuggingFace       │
│     │  ├─ NEIN → Key ist Placeholder ⚠️                 │
│     │  └─ Gehe zu Step 3                                │
│     │                                                     │
│     ├─ Model Selection:                                  │
│     │  ├─ "code" task? → StarCoder2 oder CodeLlama      │
│     │  ├─ "chat" task? → DeepSeek-V3 oder Mistral      │
│     │  └─ "analyze"? → DeepSeek-V3                      │
│     │                                                     │
│     └─ RESULTAT (wenn Real Key):                        │
│        ├─ KOSTENLOS ✅ ($0.00)                           │
│        ├─ Open-Source Modelle ✅                         │
│        ├─ Inference API von HuggingFace                 │
│        └─ CHOICE: huggingface                            │
│                                                            │
│                                                            │
│  ❌ Step 2 FAILED (HF Placeholder)?                      │
│     → Gehe zu Step 3 (Fallback - TEUER!)                │
│                                                            │
│  ✅ Step 3: OpenAI Fallback                             │
│     ├─ OPENAI_API_KEY verfügbar? ✅                      │
│     ├─ Model Selection:                                  │
│     │  ├─ task == "code"? → gpt-4 ✅                   │
│     │  ├─ task == "summarize"? → gpt-4o (faster) ✅    │
│     │  └─ task == "chat"? → gpt-4o-mini (cheaper) ✅   │
│     │                                                     │
│     └─ RESULTAT:                                         │
│        ├─ TEUER ❌ ($0.03-0.06 per 1K tokens)           │
│        ├─ ZUVERLÄSSIG ✅ (Production-tested)            │
│        ├─ Response von OpenAI API                       │
│        ├─ Cost tracking für Billing                     │
│        └─ CHOICE: openai                                 │
│                                                            │
│                                                            │
│  💡 OPTIMIZATION ALERT:                                  │
│     Wenn HuggingFace Key fehlte → $27-54/Day Waste! 💸  │
│     (Normalerweise kostenlos)                            │
│                                                            │
└────────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│  Sende Anfrage an GEWÄHLTEN Provider                     │
└────────────────────────────────────────────────────────────┘
  
  ┌─ GOOGLE GEMINI ─────────────────────────────┐
  │ POST https://generativelanguage.googleapis   │
  │         /v1/models/gemini-2.0-flash:        │
  │         generateContent                     │
  │                                              │
  │ Headers: x-goog-api-key: AIzaSyCj...       │
  │ Payload: { contents: [{ parts: [...] }] }  │
  │ Cost: $0.00 ✅                              │
  └──────────────────────────────────────────────┘
  
  ┌─ HUGGINGFACE API ───────────────────────────┐
  │ POST https://api-inference.huggingface.co/  │
  │     models/deepseek-ai/DeepSeek-V3          │
  │                                              │
  │ Headers: Authorization: Bearer hf_...      │
  │ Payload: { inputs: "..." }                  │
  │ Cost: $0.00 ✅ (atau free tier)            │
  └──────────────────────────────────────────────┘
  
  ┌─ OPENAI API ────────────────────────────────┐
  │ POST https://api.openai.com/v1/chat/        │
  │     completions                             │
  │                                              │
  │ Headers: Authorization: Bearer sk_...      │
  │ Payload: { model: "gpt-4o", messages: [] }│
  │ Cost: $0.03-0.06 per 1K tokens ❌          │
  └──────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│  Response kehrt zu User zurück                           │
└────────────────────────────────────────────────────────────┘
```

**Kosten-Szenario (1000 Anfragen/Tag):**
```
Google: 100 Anfragen/Tag (1500 Limit)
  → Cost: $0.00

HuggingFace: 900 Anfragen/Tag (wenn Key richtig)
  → Cost: $0.00

TOTAL: $0.00/Tag ✅ (IDEAL)


Aber mit HuggingFace Placeholder:
Google: 100 Anfragen/Tag
  → Cost: $0.00

OpenAI: 900 Anfragen/Tag (FALLBACK!)
  → Cost: $0.03 * 900 = ~$27/Day
  → Monthly: ~$810/Month ❌ TEUER!

UNTERSCHIED: $810/Month verschwenden! 💸
```

---

## 🤖 3. NEXIFYAI MASTER ORCHESTRATION (OFFLINE)

```
┌────────────────────────────────────────────────────────────┐
│  master-orchestrator.ts startet:                          │
│  const orchestrator = new MasterOrchestrator()            │
└────────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│  Step 1: Initialisiere Master IQ Supabase Client         │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  const masterClient = createClient(                       │
│    NEXIFYAI_MASTER_SUPABASE_URL,        ✅ RICHTIG       │
│    NEXIFYAI_MASTER_SUPABASE_ANON_KEY    ❌ FALSCH! 🔴   │
│  )                                                        │
│                                                            │
│  Erwartet:                                               │
│    URL: https://twkdrljfjkbypyhdnhyw.supabase.co ✅     │
│    Key: eyJ...ref: twkdrljfjkbypyhdnhyw... ✅           │
│                                                            │
│  IST in .env.local:                                      │
│    URL: https://twkdrljfjkbypyhdnhyw.supabase.co ✅     │
│    Key: eyJ...ref: ykfufejycdgwonrlbhzn... ❌           │
│    └─ FALSCH! (MyDispatch Key statt Master IQ Key)      │
│                                                            │
│  Validierung im Supabase Backend:                        │
│    ├─ Token signiert mit Secret von: ykfufejycdgwonrlbhzn
│    ├─ Projekt erwartet Secret von: twkdrljfjkbypyhdnhyw
│    ├─ Secret-Mismatch! ❌                                │
│    └─ Error: "Invalid JWT" 🔴 STOP HERE                 │
│                                                            │
│  ⚡ RESULTAT:                                             │
│     Client kann sich nicht authentifizieren ❌           │
│     master-orchestrator bleibt OFFLINE 🔴               │
│                                                            │
└────────────────────────────────────────────────────────────┘

                    🔴 ERROR HERE 🔴
         (IF Keys nicht fixed würde es hier stoppen)

ABER wenn wir Keys fixen:

┌────────────────────────────────────────────────────────────┐
│  Step 1 FIXED: Authentifizierung erfolgreich ✅           │
├────────────────────────────────────────────────────────────┤
│  Client ist jetzt authenticated zu Master IQ              │
│  → JWT validiert ✅                                        │
│  → Ready für Database Queries                             │
└────────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│  Step 2: Lade Master Task Queue                           │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  const tasks = await masterClient                         │
│    .from('master_tasks')  ← Versucht Tabelle zu lesen    │
│    .select('*')                                           │
│    .eq('status', 'pending')                              │
│                                                            │
│  AKTUELL: ❌ Fehler!                                      │
│    Error: "relation master_tasks does not exist" 🔴      │
│    Grund: Migration 040 wurde nicht deployed!            │
│                                                            │
│  IF Migration deployed wäre:                             │
│    ✅ master_tasks Tabelle existiert                     │
│    ✅ Kann pending Tasks lesen                           │
│    ✅ Orchestrator kann Tasks verarbeiten                │
│                                                            │
└────────────────────────────────────────────────────────────┘

                    🔴 ERROR HERE 🔴
        (IF Migration nicht deployed würde es hier stoppen)

ABER wenn wir Migration deployen:

┌────────────────────────────────────────────────────────────┐
│  Step 2 FIXED: Task Queue ist online ✅                   │
├────────────────────────────────────────────────────────────┤
│  ├─ master_tasks Tabelle vorhanden ✅                     │
│  ├─ master_agents Tabelle vorhanden ✅                    │
│  ├─ master_metrics Tabelle vorhanden ✅                   │
│  └─ Ready für Orchestration                              │
└────────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│  Step 3: Registriere verfügbare Agents                    │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  agentRegistry.register({                                │
│    id: 'agent_1',                                        │
│    type: 'dispatcher',                                   │
│    capabilities: ['route-optimization', 'assignment']    │
│  })                                                       │
│                                                            │
│  8 Agent-Typen verfügbar:                                │
│    1. dispatcher (Fahrt-Zuweisung)                       │
│    2. route-optimizer (Route-Optimierung)                │
│    3. cost-analyzer (Kostenanalyse)                      │
│    4. safety-auditor (Sicherheitsprüfung)                │
│    5. performance-monitor (Performance)                  │
│    6. compliance-checker (Compliance)                    │
│    7. ai-assistant (AI Support)                          │
│    8. workflow-orchestrator (Workflow-Koordination)      │
│                                                            │
│  Speichern in: master_agents Tabelle ✅                  │
│                                                            │
└────────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│  Step 4: Starte Task Processing Loop                      │
├────────────────────────────────────────────────────────────┤
│  ├─ Poll: Alle 100ms für neue master_tasks               │
│  ├─ Select: Agent mit passenden Capabilities             │
│  ├─ Execute: Agent processes Task                        │
│  ├─ Report: Resultat speichern in master_metrics         │
│  └─ Loop: Wiederhole für nächste Task                    │
└────────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│  ✅ RESULTAT: Master Orchestrator ONLINE                  │
│                                                            │
│  Multi-Agent System verfügbar:                           │
│    ├─ Parallele Task-Verarbeitung                        │
│    ├─ Intelligente Agent-Selektion                       │
│    ├─ Performance-Tracking                               │
│    ├─ Compliance-Überwachung                             │
│    └─ Automated Workflow-Orchestration                   │
└────────────────────────────────────────────────────────────┘
```

**Fix-Reihenfolge (Kritisch!):**
```
1. Keys fixen (JWT Mismatch) ← ERST DIES!
   └─ Ohne Auth funktioniert nichts

2. DANN Migration deployen (Schema)
   └─ Ohne Tabellen keine Daten

3. DANN master-orchestrator starten
   └─ Mit beiden Voraussetzungen funktioniert es
```

---

## 💾 4. DATENBANK SCHEMA ABHÄNGIGKEITEN

```
HIERARCHIE:

┌─ MyDispatch Datenbank (ykfufejycdgwonrlbhzn) ──────────┐
│                                                         │
│  Migration 001-039: Deployed ✅                        │
│  ├─ users (Auth)                                       │
│  │  └─ RLS: Nur eigener User sichtbar                 │
│  │                                                     │
│  ├─ profiles (company_id denormalized) ← KEY!          │
│  │  └─ RLS: Nur eigene company_id                     │
│  │  └─ USED BY: Alle APIs zur company_id Lookup!      │
│  │                                                     │
│  ├─ companies (Multi-Tenant Root)                      │
│  │  ├─ subscription_status (active|trial|expired)      │
│  │  ├─ RLS: nur wenn user.company_id matches          │
│  │  └─ middleware.ts prüft subscription_status ✅     │
│  │                                                     │
│  ├─ bookings (Fahrten)                                │
│  │  ├─ company_id + RLS ✅                            │
│  │  ├─ status: pending → confirmed → assigned → ...   │
│  │  └─ Stripe Webhook nach completion                 │
│  │                                                     │
│  ├─ customers (Fahrgäste pro Company)                 │
│  │  └─ company_id + RLS ✅                            │
│  │                                                     │
│  ├─ drivers (Fahrer)                                  │
│  │  └─ company_id + RLS ✅                            │
│  │                                                     │
│  ├─ vehicles (Fahrzeuge)                              │
│  │  └─ company_id + RLS ✅                            │
│  │                                                     │
│  └─ shifts (Schichten)                                │
│     └─ company_id + RLS ✅                            │
│                                                         │
└─────────────────────────────────────────────────────────┘
         ↓ (Abhängigkeit)
         │
         ├─ Alle API Routes nutzen: profiles.company_id ✅
         ├─ Alle Queries haben: .eq('company_id', id) ✅
         ├─ Alle Tabellen haben: RLS Policies ✅
         └─ RESULTAT: Multi-Tenant Isolation ✅


┌─ Master IQ Datenbank (twkdrljfjkbypyhdnhyw) ──────────┐
│                                                         │
│  Migration 040: Lokal vorhanden ✅                     │
│  Migration 040: Zu Master IQ deployed? ❌              │
│                                                         │
│  Schema (sobald deployed):                             │
│  ├─ master_tasks (Workflow Tasks)                      │
│  │  ├─ id, type, status, assigned_agent                │
│  │  ├─ inputs, outputs, metadata                       │
│  │  └─ Queried von: master-orchestrator.ts             │
│  │                                                     │
│  ├─ master_agents (Agent Registry)                     │
│  │  ├─ id, type, status, capabilities                  │
│  │  ├─ last_heartbeat, performance_score               │
│  │  └─ Accessed von: agent-registry.ts                 │
│  │                                                     │
│  ├─ master_metrics (Performance Tracking)              │
│  │  ├─ id, agent_id, task_id, timestamp                │
│  │  ├─ duration, tokens_used, cost                     │
│  │  └─ Used for: Analytics + Billing                   │
│  │                                                     │
│  └─ master_agent_capabilities (Fähigkeits-Mapping)    │
│     ├─ agent_id, capability, confidence_score          │
│     └─ Used for: Intelligent Agent Selection           │
│                                                         │
│  BLOCKER: Kann nicht deployed bis:                     │
│    ├─ JWT Keys in .env.local korrekt sind ✅           │
│    ├─ master-client.ts kann authentifizieren ✅        │
│    └─ `supabase db push` erfolgreich ist ✅            │
│                                                         │
└─────────────────────────────────────────────────────────┘
                    ↓ (Wird gepusht)
         
  Impact nach Deployment:
    ├─ master-orchestrator.ts startet ✅
    ├─ agent-registry.ts funktioniert ✅
    ├─ Multi-Agent Workflows möglich ✅
    └─ RESULTAT: NeXifyAI Master Online ✅
```

---

## 🔐 5. JWT TOKEN VALIDIERUNG (Technisch)

```
CLIENT REQUEST:
┌──────────────────────────────────────────────┐
│  POST /api/bookings                          │
│  Authorization: Bearer eyJ...                │
│  Body: { customer_name: "Max" }              │
└──────────────────────────────────────────────┘
                          ↓
                    
TOKEN DECODED (ohne Validierung):
{
  iss: "supabase",
  ref: "ykfufejycdgwonrlbhzn",  ← Projekt-Referenz
  role: "anon",                  ← Public Role
  iat: 1763984460,               ← Issued At
  exp: 2079560460                ← Expiration
}

ABER: Brauchen wir zu dem Token auch den SECRET!


SZENARIO 1: Token ist für MyDispatch (ykfufejycdgwonrlbhzn)
───────────────────────────────────────────────────────────

Token.header: { alg: "HS256", typ: "JWT" }
Token.payload: { ref: "ykfufejycdgwonrlbhzn", ... }
Token.signature: [HMAC-SHA256(header.payload, SECRET_MyDispatch)]

HMAC Calculation:
  message = "eyJ...header...eyJ...payload"
  secret = "qA/FVx0XbRVj1BeNr0ZfX6oTcvhTaKs4S9NUcJBa6PBUr2Ec6/lFJiNDE3p6OnzgE421MyIaGlF9Q8f8rduxYw=="
           (← SECRET von ykfufejycdgwonrlbhzn MyDispatch!)
  
  signature = HMAC_SHA256(message, secret)

✅ Wenn Server hat Secret von ykfufejycdgwonrlbhzn:
   ├─ Server kann signature validieren ✅
   ├─ Token ist authentic ✅
   └─ Request accepted ✅


SZENARIO 2: Derselbe Token zu Master IQ Server (twkdrljfjkbypyhdnhyw)
─────────────────────────────────────────────────────────────────────

Token ist gleich wie oben:
  payload: { ref: "ykfufejycdgwonrlbhzn", ... }
  signature: [HMAC-SHA256(..., SECRET_MyDispatch)]

Server von Master IQ hat:
  secret = [Secret von twkdrljfjkbypyhdnhyw]
  (← ANDERER Secret!)

HMAC Validierung:
  expected_signature = HMAC_SHA256(message, SECRET_MasterIQ)
  actual_signature = [was im Token ist]
  
  expected_signature ≠ actual_signature ❌
  
  ERROR: "Invalid JWT" 🔴

RESULTAT: ❌ Request rejected!


WARUM?
  ├─ Token ist signiert mit Secret A
  ├─ Server erwartet Secret B
  ├─ Signatures matchen nicht
  └─ Sicherheitsmechanismus funktioniert!


DIE LÖSUNG:
  Generiere einen NEUEN Token mit Secret von twkdrljfjkbypyhdnhyw
  
  NEUER Token:
    payload: { ref: "twkdrljfjkbypyhdnhyw", ... }
    signature: [HMAC-SHA256(..., SECRET_MasterIQ)]
  
  Master IQ Server validiert:
    expected = HMAC_SHA256(message, SECRET_MasterIQ) ✅
    actual = [was im Token ist] ✅
    
    expected == actual ✅ TOKEN VALID!
```

---

## 🔄 6. GITHUB ACTIONS CI/CD PIPELINE

```
┌────────────────────────────────────────────────────────────┐
│  Developer pushed: git push origin main                    │
└────────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│  GitHub Actions Trigger: .github/workflows/*.yml           │
│  Event: "push to main branch"                             │
└────────────────────────────────────────────────────────────┘
                          ↓

┌─ Job 1: LINT & TYPE-CHECK ──────────────────────────┐
│                                                      │
│  1️⃣ npm install (dependencies)                     │
│     └─ pnpm install --frozen-lockfile              │
│                                                      │
│  2️⃣ ESLint (167 Warnings ⚠️)                       │
│     └─ pnpm lint                                    │
│     └─ ⚠️ Warnings aber NICHT blocking              │
│     └─ Build continues                              │
│                                                      │
│  3️⃣ TypeScript Type Check ✅                       │
│     └─ pnpm type-check                              │
│     └─ ✅ No errors                                │
│     └─ Build continues                              │
│                                                      │
│  4️⃣ Security Scan (optional)                       │
│     └─ snyk scan (wenn configured)                 │
│     └─ 0 Security issues ✅                         │
│                                                      │
└──────────────────────────────────────────────────────┘
           ↓ (IF all checks pass)

┌─ Job 2: BUILD ──────────────────────────────────────┐
│                                                      │
│  1️⃣ Next.js Build                                  │
│     └─ pnpm build                                   │
│     └─ Compiles: React + TypeScript → JavaScript   │
│     └─ Output: .next/ folder                       │
│     └─ ✅ Success                                  │
│                                                      │
│  2️⃣ Generate Static Assets                        │
│     └─ CSS minification                             │
│     └─ JavaScript minification                      │
│     └─ Image optimization                           │
│     └─ Font loading optimization                    │
│     └─ ✅ Complete                                 │
│                                                      │
└──────────────────────────────────────────────────────┘
           ↓ (IF build success)

┌─ Job 3: DEPLOY ─────────────────────────────────────┐
│                                                      │
│  Trigger: Vercel Auto-Deploy                       │
│  ├─ GitHub Push Webhook → Vercel                   │
│  ├─ Vercel CLI: vercel --prod                      │
│  │  └─ Upload .next/ folder                        │
│  │  └─ Deploy to my-dispatch.de                    │
│  │  └─ CloudFlare CDN caching                      │
│  ├─ Preview URL: auto-generated                    │
│  ├─ Production URL: my-dispatch.de ✅              │
│  └─ DNS: CNAME record pointing to Vercel           │
│                                                      │
│  Zeitdauer: ~2-5 Minuten                           │
│                                                      │
│  ✅ RESULT: Live auf Production!                   │
│                                                      │
└──────────────────────────────────────────────────────┘
           ↓

┌─ MONITORING ────────────────────────────────────────┐
│                                                      │
│  Vercel Dashboard:                                 │
│    ├─ Build Status ✅                              │
│    ├─ Performance Metrics                          │
│    ├─ Error Tracking                               │
│    ├─ Traffic Analytics                            │
│    └─ Real-time Logs                               │
│                                                      │
│  Health Check:                                     │
│    └─ GET /api/health                              │
│    └─ Returns: { status: "ok", ... }              │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

## 📊 7. DEPENDENCY GRAPH (Gesamt)

```
                    ┌─────────────────────┐
                    │   GitHub Repository │
                    │  (u4231458123-droid)│
                    └──────────┬──────────┘
                               │ (push to main)
                               ↓
                    ┌─────────────────────┐
                    │ GitHub Actions CI/CD│
                    │  (lint→build→test)  │
                    └──────────┬──────────┘
                               │ (all tests pass)
                               ↓
        ┌──────────────────────────────────────────┐
        │         Vercel Deployments                │
        ├──────────────────────────────────────────┤
        │  Main Project              Gateway Project│
        │  my-dispatch.de            Demo Gateway   │
        │  prj_nxuo9HGn...          prj_yPnb9gGr... │
        └──────────────────────────────────────────┘
              ↓                          ↓
        ┌──────────────────────────────────────────┐
        │      .env.local (Runtime Config)          │
        ├──────────────────────────────────────────┤
        │ ✅ MyDispatch Supabase Keys              │
        │ ❌ Master IQ Keys (FALSCH)               │
        │ ✅ AI Provider Keys                      │
        │ ✅ Stripe Keys                           │
        │ ⚠️ HuggingFace Placeholder               │
        └──────────────────────────────────────────┘
              ↓
        ┌──────────────────────────────────────────┐
        │      Application Runtime                  │
        ├──────────────────────────────────────────┤
        │ middleware.ts                            │
        │  ├─ Auth Check (JWT)                     │
        │  ├─ Subscription Check                   │
        │  ├─ Master Account Bypass                │
        │  └─ Route Protection                     │
        │                                          │
        │ API Routes (40x)                         │
        │  ├─ /api/bookings                       │
        │  ├─ /api/drivers                        │
        │  ├─ /api/ai/* (AI Integration)          │
        │  ├─ /api/health                         │
        │  └─ ... (37 more)                       │
        │                                          │
        │ React Components (181x)                  │
        │  ├─ Dashboard                            │
        │  ├─ Booking Forms                        │
        │  ├─ Driver Management                    │
        │  └─ AI Chat Interface                    │
        └──────────────────────────────────────────┘
              ↓                ↓              ↓
        ┌──────┐        ┌──────┐      ┌────────────┐
        │MyDisp│        │ AI   │      │Stripe      │
        │atch  │        │Router│      │Webhooks    │
        │ DB   │        │      │      │            │
        └──────┘        └──────┘      └────────────┘
                             ↓              ↓
                    ┌────────────────────────────┐
                    │  External APIs             │
                    ├────────────────────────────┤
                    │ • Google Gemini (Free)    │
                    │ • HuggingFace (Free)      │
                    │ • OpenAI (Paid)           │
                    │ • Stripe (Payment)        │
                    └────────────────────────────┘
```

---

## ✅ SUMMARY: Logische Zusammenhänge

1. **Multi-Layer Security:** Auth → API → RLS (3 unabhängige Layer)
2. **Cost-Optimized AI:** Google → HF → OpenAI (intelligentes Fallback)
3. **Multi-Tenant Isolation:** company_id auf allen Ebenen (erzwungen)
4. **Master IQ Blockade:** 2 Fehler (Keys + Migration) aber behebbar
5. **CI/CD Automation:** GitHub → Actions → Vercel (vollständig automatisch)
6. **Database Dual-Project:** MyDispatch (operational) + Master IQ (offline)
7. **Configuration Mismatch:** .env.local hat alte Keys → Neue Schlüssel nötig

**Total Fix-Zeit:** ~30 Minuten
- JWT Keys Correction: 5 min
- Migration Deployment: 15 min
- Commit & Deploy: 10 min

