# 🤖 MyDispatch - MCP Server Dokumentation

**Version:** 1.0.0 | **Datum:** 09.12.2025 | **Status:** ✅ PRODUCTION READY

---

## 📋 Inhaltsverzeichnis

1. [MCP Server Übersicht](#1-mcp-server-übersicht)
2. [Konfiguration & Setup](#2-konfiguration--setup)
3. [Service-Verbindungen](#3-service-verbindungen)
4. [Verwendung mit AI-Agents](#4-verwendung-mit-ai-agents)
5. [Health Checks & Monitoring](#5-health-checks--monitoring)
6. [Troubleshooting](#6-troubleshooting)

---

## 1. MCP Server Übersicht

### Was ist MCP?

**Model Context Protocol** - Ein standardisiertes Protokoll für AI-Modelle (Claude, ChatGPT) um mit Services zu interagieren.

**MyDispatch nutzt MCP für:**

- Supabase Database Access (via Supabase MCP)
- AI Model Integration (via HuggingFace MCP)
- Stripe Payment Processing
- Resend Email Service
- Cloudflare AI Gateway

### MCP Architektur

```
┌──────────────────────────────────────────────────────┐
│               AI AGENT (Claude/Copilot)              │
└────────────────────┬─────────────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │   MCP Client               │
        │ (Copilot Extension)        │
        └────────────┬───────────────┘
                     │
            ┌────────┼────────┐
            │        │        │
            ▼        ▼        ▼
      ┌──────────┐ ┌──────────┐ ┌──────────┐
      │ Supabase │ │HuggingFace│ │  Stripe │
      │   MCP    │ │    MCP    │ │   MCP   │
      └──────────┘ └──────────┘ └──────────┘
            │        │        │
            ▼        ▼        ▼
      ┌──────────┐ ┌──────────┐ ┌──────────┐
      │PostgreSQL│ │ Models   │ │ Payments │
      │Database  │ │(DeepSeek)│ │(Webhooks)│
      └──────────┘ └──────────┘ └──────────┘
```

---

## 2. Konfiguration & Setup

### 📍 Dateistruktur

```
config/
├── mcp-unified.json          ✅ Master Config (alle Services)
├── mcp-supabase.json         ✅ Supabase Config
└── mcp-huggingface.json      ✅ HuggingFace Config

v0-header-component/
└── mcp-unified.json          ❌ FALSCH PLATZIERT (REMOVE)

lib/
└── mcp/
    ├── server.ts             ✅ MCPServer Class
    ├── types.ts              ✅ TypeScript Types
    └── index.ts              ✅ Exports
```

### 🔧 config/mcp-unified.json (Master Config)

```json
{
  "mcpServers": {
    "supabase": {
      "command": "node",
      "args": ["--experimental-modules", "supabase-mcp-server/dist/index.js"],
      "env": {
        "SUPABASE_URL": "https://ykfufejycdgwonrlbhzn.supabase.co",
        "SUPABASE_API_KEY": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "SUPABASE_PROJECT_ID": "ykfufejycdgwonrlbhzn"
      }
    },
    "huggingface": {
      "command": "node",
      "args": ["--experimental-modules", "huggingface-mcp-server/dist/index.js"],
      "env": {
        "HUGGINGFACE_API_KEY": "hf_...",
        "HUGGINGFACE_API_BASE": "https://api-inference.huggingface.co/models"
      }
    },
    "stripe": {
      "command": "node",
      "args": ["stripe-mcp-server.js"],
      "env": {
        "STRIPE_API_KEY": "sk_live_...",
        "STRIPE_WEBHOOK_SECRET": "whsec_..."
      }
    },
    "cloudflare": {
      "command": "node",
      "args": ["cloudflare-mcp-server.js"],
      "env": {
        "CLOUDFLARE_API_TOKEN": "...",
        "CLOUDFLARE_ACCOUNT_ID": "..."
      }
    },
    "resend": {
      "command": "node",
      "args": ["resend-mcp-server.js"],
      "env": {
        "RESEND_API_KEY": "re_..."
      }
    }
  }
}
```

### 🔑 Erforderliche Umgebungsvariablen

```bash
# Supabase
SUPABASE_URL=https://ykfufejycdgwonrlbhzn.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_PROJECT_ID=ykfufejycdgwonrlbhzn

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# HuggingFace
HUGGINGFACE_API_KEY=hf_...

# Resend
RESEND_API_KEY=re_...

# Google Maps
GOOGLE_MAPS_API_KEY=...

# Cloudflare
CLOUDFLARE_API_TOKEN=...
CLOUDFLARE_ACCOUNT_ID=...
```

### 📝 Setup-Anleitung (5 Minuten)

**Step 1: Überprüfe Konfigurationsdateien**

```bash
# Sollte existieren:
ls config/mcp-*.json
# Output: mcp-supabase.json, mcp-huggingface.json, mcp-unified.json
```

**Step 2: Umgebungsvariablen setzen**

```bash
# Lokal: .env.local
SUPABASE_URL=...
STRIPE_SECRET_KEY=...
# etc.

# Vercel: https://vercel.com/mydispatch/settings/environment-variables
# Upload alle Keys
```

**Step 3: MCP Server validieren**

```bash
# Terminal:
node lib/mcp/server.ts --health-check

# Erwartete Output:
# ✅ Supabase: Connected (ykfufejycdgwonrlbhzn)
# ✅ HuggingFace: Connected (models loaded)
# ✅ Stripe: Connected (webhook active)
# ✅ Resend: Connected (rate limit: 100/min)
# ✅ Cloudflare: Connected (gateway active)
```

---

## 3. Service-Verbindungen

### 🗄️ Supabase MCP

**URL:** `https://mcp.supabase.com/mcp?project_ref=ykfufejycdgwonrlbhzn`

**Funktionen:**

- Query Database (SELECT, INSERT, UPDATE, DELETE)
- Execute RPC Functions
- Manage Auth Users
- File Storage Access
- Real-time Subscriptions

**Beispiel: Database Query via MCP**

```typescript
// In AI Agent (Claude Copilot):
const tables = await mcp.supabase.listTables()
// Returns: profiles, drivers, bookings, customers, etc.

const bookings = await mcp.supabase.query({
  table: 'bookings',
  filters: { company_id: 'company_xyz' },
  limit: 10,
})
// Returns: List of bookings for company
```

### 🤖 HuggingFace MCP

**URL:** `https://huggingface.co/mcp`

**Verfügbare Modelle:**

```
deepseek-ai/DeepSeek-V3          # Premium reasoning
Qwen/Qwen2.5-72B-Instruct         # German support
mistralai/Mistral-7B-Instruct-v0.1 # Fast inference
```

**Beispiel: AI Model Inference**

```typescript
// In AI Agent:
const response = await mcp.huggingface.generate({
  model: 'deepseek-ai/DeepSeek-V3',
  prompt: 'Optimize this booking route: A→B→C',
  temperature: 0.7,
  max_tokens: 500,
})
// Returns: Optimized route suggestion
```

### 💳 Stripe MCP

**Funktionen:**

- Create Payment Intents
- Manage Subscriptions
- Webhook Handling
- Customer Management

**Beispiel: Subscription Management**

```typescript
const subscription = await mcp.stripe.createSubscription({
  customer_id: 'cus_xxx',
  price_id: 'price_business_monthly',
  trial_days: 7,
})
// Returns: subscription_id, status: 'trialing'
```

### 📧 Resend MCP

**Funktionen:**

- Send Emails
- Template Rendering
- Batch Sends

**Beispiel: Team Invitation**

```typescript
await mcp.resend.send({
  from: 'noreply@my-dispatch.de',
  to: 'user@example.com',
  subject: 'Einladung zu MyDispatch Team',
  template: 'team-invite',
  variables: { team_name: 'Acme Corp', invite_link: '...' },
})
```

---

## 4. Verwendung mit AI-Agents

### 🔄 Workflow: Agent erstellt neuen Fahrer

```
┌─────────────────────────────────────────────┐
│ User: "Create a new driver named John Smith"│
└────────┬──────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│ Claude (Copilot) receives request            │
│ - Checks conversation context                │
│ - Loads company_id from profile              │
│ - Plans MCP calls                            │
└────────┬───────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│ Step 1: Query existing drivers (via Supabase)│
│                                              │
│ mcp.supabase.query({                        │
│   table: 'drivers',                         │
│   filters: { company_id: 'xyz' }            │
│ })                                           │
│                                              │
│ → Checks: No driver with same name          │
└────────┬───────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│ Step 2: Create new driver (via Supabase)     │
│                                              │
│ mcp.supabase.insert({                       │
│   table: 'drivers',                         │
│   data: {                                   │
│     company_id: 'xyz',                      │
│     name: 'John Smith',                     │
│     license_number: 'DL123456',             │
│     status: 'active',                       │
│     created_at: now()                       │
│   }                                          │
│ })                                           │
│                                              │
│ → Returns: driver_id = 'drv_abc123'         │
└────────┬───────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│ Step 3: Log audit entry (via Supabase)       │
│                                              │
│ mcp.supabase.insert({                       │
│   table: 'audit_logs',                      │
│   data: {                                   │
│     company_id: 'xyz',                      │
│     user_id: user_id,                       │
│     action: 'create_driver',                │
│     resource_type: 'driver',                │
│     changes: { name: 'John Smith' },        │
│     timestamp: now()                        │
│   }                                          │
│ })                                           │
└────────┬───────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│ Step 4: Response to user                     │
│                                              │
│ "✅ Driver 'John Smith' created successfully │
│  Driver ID: drv_abc123                      │
│  Status: Active"                             │
└──────────────────────────────────────────────┘
```

### 🚨 Safety Guardrails

**Automatic Checks:**

```typescript
// 1. Company-ID Validation
if (!await mcp.supabase.belongsToCompany(resource_id, company_id)) {
  throw new Error("Access Denied: Resource not in your company")
}

// 2. Rate Limiting
if (requests_per_minute > 100) {
  throw new Error("Rate limit exceeded")
}

// 3. Sensitive Data Masking
const response = await mcp.supabase.query(...)
// Removes: passwords, api_keys, credit_card_numbers
return sanitize(response)

// 4. Audit Logging
mcp.supabase.logAction({
  user_id: auth.user.id,
  action: 'query_database',
  resource: 'drivers',
  timestamp: now()
})
```

---

## 5. Health Checks & Monitoring

### 🏥 MCP Server Health Check

```bash
# Manual check:
curl https://my-dispatch.de/api/cron/mcp-health

# Response:
{
  "status": "healthy",
  "services": {
    "supabase": {
      "status": "connected",
      "latency_ms": 45,
      "last_check": "2025-12-09T12:30:00Z"
    },
    "huggingface": {
      "status": "connected",
      "latency_ms": 230,
      "models_available": 3
    },
    "stripe": {
      "status": "connected",
      "webhook_events_received": 1250,
      "last_event": "2025-12-09T12:29:15Z"
    },
    "resend": {
      "status": "connected",
      "emails_sent_today": 156
    },
    "cloudflare": {
      "status": "connected",
      "gateway_requests": 5400
    }
  },
  "timestamp": "2025-12-09T12:30:45Z"
}
```

### 📊 Monitoring Metriken

| Service     | Metric           | Target | Alert   |
| ----------- | ---------------- | ------ | ------- |
| Supabase    | Latency          | <100ms | >500ms  |
| HuggingFace | Latency          | <500ms | >2000ms |
| Stripe      | Webhook Delivery | 99.9%  | <99%    |
| Resend      | Email Delivery   | 95%    | <90%    |
| Cloudflare  | Gateway Uptime   | 99.99% | <99%    |

### 🔔 Alerts (via Sentry/PagerDuty)

```
Critical:
- Supabase connection down → Page on-call
- Stripe webhooks failing → Page on-call
- HuggingFace models unavailable → Email notification

Warning:
- High latency (>500ms) → Slack notification
- Rate limit approaching → Slack warning
- API errors > 1% → Dashboard alert
```

---

## 6. Troubleshooting

### ❌ "Supabase connection failed"

**Diagnose:**

```bash
# Check URL
echo $SUPABASE_URL  # Should: https://ykfufejycdgwonrlbhzn.supabase.co

# Check API Key
echo $SUPABASE_ANON_KEY | cut -c1-20  # Should start with: eyJhbGc...

# Test connection
curl -X GET https://ykfufejycdgwonrlbhzn.supabase.co/rest/v1/profiles \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "apikey: $SUPABASE_ANON_KEY"
```

**Fix:**

- Verify keys in Supabase Dashboard (Settings → API)
- Check environment variables in .env.local
- Ensure network connectivity: `ping supabase.co`

### ❌ "HuggingFace API rate limited"

**Solution:**

```bash
# Check rate limit status
curl -X GET https://api-inference.huggingface.co/status \
  -H "Authorization: Bearer $HUGGINGFACE_API_KEY"

# Upgrade API key or wait 1 hour
# Check: https://huggingface.co/settings/tokens
```

### ❌ "Stripe webhook not received"

**Diagnose:**

```bash
# Check endpoint configured
# Go to: https://dashboard.stripe.com/webhooks

# Expected:
# URL: https://my-dispatch.de/api/billing/webhook
# Events: customer.subscription.*, payment_intent.*

# Test webhook (from Stripe Dashboard):
# Send test event → Check /api/cron logs
```

### ❌ "Permission denied - company_id mismatch"

**Cause:** MCP query includes wrong company_id

**Fix:**

```typescript
// ❌ Wrong
mcp.supabase.query({ table: 'bookings' })

// ✅ Correct
const company_id = await getCompanyIdFromAuth()
mcp.supabase.query({
  table: 'bookings',
  filters: { company_id: company_id }, // FORCED!
})
```

---

## Summary

| Service     | Status    | Config                        | Docs |
| ----------- | --------- | ----------------------------- | ---- |
| Supabase    | ✅ Active | `config/mcp-supabase.json`    | Full |
| HuggingFace | ✅ Active | `config/mcp-huggingface.json` | Full |
| Stripe      | ✅ Active | `config/mcp-unified.json`     | Full |
| Resend      | ✅ Active | Edge Function                 | Full |
| Cloudflare  | ✅ Active | `config/mcp-unified.json`     | Full |

**Next Steps:**

1. Verify all configs in `config/`
2. Set environment variables in Vercel
3. Run health checks: `/api/cron/mcp-health`
4. Start using with AI Agents (Copilot, Claude)

---

**Last Updated:** 09.12.2025 | **Questions?** See `.github/copilot-instructions.md`
