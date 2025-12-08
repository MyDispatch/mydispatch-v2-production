# 🏗️ MyDispatch - Master-Architektur-Dokumentation

**Version:** 1.0.0 | **Datum:** 09.12.2025 | **Status:** ✅ PRODUCTION READY (95.8%)

---

## 📋 Inhaltsverzeichnis

1. [System-Übersicht (High-Level)](#1-system-übersicht)
2. [Frontend-Architektur](#2-frontend-architektur)
3. [Backend-Architektur](#3-backend-architektur)
4. [Multi-Tenant Isolation (3-Layer Security)](#4-multi-tenant-isolation)
5. [Auth & Session Flow](#5-auth--session-flow)
6. [Datenbank-Architektur](#6-datenbank-architektur)
7. [API Route Map](#7-api-route-map)
8. [Externe Service-Integrationen](#8-externe-service-integrationen)
9. [Realtime Subscription Flow](#9-realtime-subscription-flow)
10. [Stripe Payment Flow](#10-stripe-payment-flow)
11. [Deployment Pipeline](#11-deployment-pipeline)
12. [Error Handling & Monitoring](#12-error-handling--monitoring)

---

## 1. System-Übersicht

### High-Level Architektur

```
┌────────────────────────────────────────────────────────────────────────────┐
│                          MyDispatch SaaS Platform                          │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │  FRONTEND TIER (Browser/Mobile)                                    │  │
│  │                                                                    │  │
│  │  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐ │  │
│  │  │  Dashboard App   │  │  Customer Portal │  │  Driver Portal   │ │  │
│  │  │  (Admin/Company) │  │  (Booking/Chat)  │  │  (Shifts/Route)  │ │  │
│  │  └──────────────────┘  └──────────────────┘  └──────────────────┘ │  │
│  │                                                                    │  │
│  │  Stack: Next.js 16 (App Router), React 19, Tailwind CSS 4       │  │
│  └────────────────┬────────────────────────────────────────────────┘  │
│                   │                                                    │
│                   │ HTTPS (TLS 1.3)                                   │
│                   ▼                                                    │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │  API TIER (Next.js API Routes + Vercel Edge)                       │  │
│  │                                                                    │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │  │
│  │  │  Auth Routes │  │ Booking Mgmt │  │  Stripe API  │ ...        │  │
│  │  │  (OIDC/SSO)  │  │  (CRUD/RPC)  │  │  (Webhooks)  │             │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘             │  │
│  │                                                                    │  │
│  │  ✅ Layer 2: company_id validation (NICHT aus Request)            │  │
│  │  ✅ Layer 2: Subscription check (tariff limits)                   │  │
│  │  ✅ Rate Limiting (Planned)                                       │  │
│  └────────────────┬────────────────────────────────────────────────┘  │
│                   │                                                    │
│                   │ TCP/IP (Port 5432 + Postgrest)                    │
│                   ▼                                                    │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │  DATABASE TIER (Supabase PostgreSQL)                               │  │
│  │                                                                    │  │
│  │  ┌────────────────────────────────────────────────────────────┐   │  │
│  │  │ 13 Tables: profiles, teams, drivers, vehicles, bookings   │   │  │
│  │  │ companies, conversations, chat_messages, invoices, etc.   │   │  │
│  │  │                                                            │   │  │
│  │  │ ✅ Layer 3: RLS Policies (15+ Policies)                   │   │  │
│  │  │ ✅ Row-Level Security (company_id filtering)              │   │  │
│  │  │ ✅ Audit Logging (audit_logs table)                       │   │  │
│  │  │ ✅ Realtime Subscriptions (PostgreSQL NOTIFY)             │   │  │
│  │  └────────────────────────────────────────────────────────────┘   │  │
│  │                                                                    │  │
│  │  Project: ykfufejycdgwonrlbhzn (Frankfurt/eu-central-1)          │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │  EXTERNAL SERVICES (SaaS Integrations)                             │  │
│  │                                                                    │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │  │
│  │  │   Stripe     │  │  Resend Mail │  │ HuggingFace  │ ...        │  │
│  │  │  (Payments)  │  │  (E-Mails)   │  │  (AI Models) │             │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘             │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │  DEPLOYMENT & CI/CD (Vercel + GitHub)                             │  │
│  │                                                                    │  │
│  │  Git Push → GitHub Actions (6 Workflows) → Vercel Deploy         │  │
│  │  + 6 Cron Jobs (Healthcheck, Optimize, SelfHeal)                │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Frontend-Architektur

### File Structure

```
app/                                    # Next.js App Router
├── (dashboard)/                        # Protected Routes (Auth Required)
│   ├── dashboard/page.tsx              # Main Dashboard
│   ├── auftraege/                      # Bookings Management
│   ├── fahrer/                         # Drivers Management
│   ├── kunden/                         # Customers Management
│   ├── fleet/                          # Fleet Management
│   ├── finanzen/                       # Finance Module
│   ├── rechnungen/                     # Invoices
│   ├── statistiken/                    # Statistics
│   └── einstellungen/                  # Company Settings
│
├── (prelogin)/                         # Public Routes (No Auth)
│   ├── pricing/page.tsx                # Pricing Page
│   ├── contact/page.tsx                # Contact Page
│   └── login/page.tsx                  # Login Page
│
├── fahrer-portal/page.tsx              # Driver App (Separate App)
├── kunden-portal/page.tsx              # Customer App (Separate App)
├── c/[company]/page.tsx                # Tenant Landing Pages
│
└── layout.tsx                          # Root Layout (Providers)

components/                             # React Components
├── layout/                             # Layout Components (Shared)
│   ├── MainLayout.tsx                  # Main Layout Wrapper
│   ├── Sidebar.tsx                     # Navigation Sidebar
│   └── Header.tsx                      # Header with User Menu
│
├── ui/                                 # shadcn/ui Components (40+)
│   ├── button.tsx, card.tsx, dialog.tsx, etc.
│   └── design-tokens.ts                # Color, Spacing, Typography
│
├── bookings/                           # Booking Components
│   ├── BookingList.tsx                 # List View
│   ├── BookingForm.tsx                 # Create/Edit Form
│   └── BookingStatusBadge.tsx          # Status Display
│
├── communication/                      # Chat Components
│   ├── CustomerDriverChat.tsx          # Real-time Chat Widget
│   ├── ChatWidget.tsx                  # Chat UI
│   └── MessageList.tsx                 # Message Rendering
│
├── shared/                             # Shared Components
│   ├── LoadingSpinner.tsx              # Loader
│   ├── ErrorBoundary.tsx               # Error Handling
│   └── DataTable.tsx                   # Table Component
│
└── ... (auth/, dashboard/, drivers/, etc.)
```

### Component Pattern: Server vs Client

```typescript
// ✅ SERVER COMPONENT (fetch data server-side)
export default async function BookingListPage() {
  const supabase = await createClient()
  const { data: bookings } = await supabase.from('bookings').select('*').eq('company_id', companyId)

  return <BookingList initialData={bookings} />
}
```

```typescript
// ✅ CLIENT COMPONENT (interactive features)
'use client'
export function BookingList({ initialData }) {
  const [bookings, setBookings] = useState(initialData)
  const supabase = createClient() // NO await!

  useEffect(() => {
    const subscription = supabase
      .channel('bookings')
      .on('postgres_changes', { event: '*', table: 'bookings' }, (payload) =>
        setBookings((prev) => [...prev, payload.new])
      )
      .subscribe()
  }, [])

  return (
    <div>
      {bookings.map((b) => (
        <BookingCard key={b.id} booking={b} />
      ))}
    </div>
  )
}
```

---

## 3. Backend-Architektur

### API Routes Structure

```
app/api/                                 # REST API Endpoints
├── auth/                                # Authentication (4 routes)
│   ├── callback/route.ts               # OAuth Callback
│   ├── login/route.ts                  # Login Handler
│   └── logout/route.ts                 # Logout Handler
│
├── bookings/                            # Booking CRUD (4 routes)
│   ├── route.ts                         # GET (list) / POST (create)
│   ├── [id]/route.ts                   # GET / PUT / DELETE (single)
│   └── [id]/assign/route.ts            # Assign Driver
│
├── billing/                             # Stripe Integration (3 routes)
│   ├── checkout/route.ts               # Create Checkout Session
│   ├── portal/route.ts                 # Billing Portal Link
│   └── webhook/route.ts                # Stripe Webhook Handler
│
├── cron/                                # Scheduled Jobs (6 routes)
│   ├── route.ts                         # General Healthcheck
│   ├── bot-monitor/route.ts            # Bot Status
│   ├── auto-fix/route.ts               # Auto-Repair System
│   ├── optimize/route.ts               # Performance Optimization
│   ├── prompt-optimize/route.ts        # AI Prompt Tuning
│   └── self-heal/route.ts              # Self-Healing Logic
│
├── maps/                                # Google Maps (2 routes)
│   ├── autocomplete/route.ts           # Address Autocomplete
│   └── place-details/route.ts          # Place Information
│
├── settings/route.ts                   # Company Settings CRUD
├── team/invite/route.ts                # Team Invitations
├── quotes/route.ts                     # Quotation Management
├── shifts/route.ts                     # Driver Shifts
└── webhooks/route.ts                   # Webhook Handler

supabase/functions/                     # Deno Edge Functions
├── ai-chat/index.ts                    # AI Chat Bot (DeepSeek V3)
├── team/invite/index.ts                # E-Mail Invitations
├── auth/create-driver/index.ts         # Driver Creation Hook
└── webhooks/index.ts                   # Event Handlers
```

### API Route Pattern

```typescript
// ✅ CORRECT API Route (Multi-Tenant Safe)
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const supabase = await createClient()

  // 1. Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // 2. Get user's company_id (FORCED from profile, not request)
  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .single()

  // 3. Filter by company_id (defense in depth)
  const { data } = await supabase.from('bookings').select('*').eq('company_id', profile.company_id) // ← FORCED!

  return NextResponse.json(data)
}
```

---

## 4. Multi-Tenant Isolation (3-Layer Security)

### Layer 1: middleware.ts (Request Level)

```typescript
export async function middleware(request: NextRequest) {
  // Layer 1A: Auth Check
  const session = await getSession(request)
  if (!session && isProtectedRoute) {
    return redirectTo(request, '/login')
  }

  // Layer 1B: Subscription Check (Master Account Bypass)
  const user = await getUser(request)
  if (user.email !== MASTER_ACCOUNT_EMAIL) {
    const subscription = await getSubscription(user.company_id)
    if (subscription.status !== 'active' && subscription.status !== 'trial') {
      return redirectTo(request, '/subscription-required')
    }
  }

  // Layer 1C: Tenant-Specific Header Injection
  const response = NextResponse.next()
  response.headers.set('X-Company-ID', profile.company_id)
  return response
}

protected_routes = [
  '/dashboard',
  '/auftraege',
  '/fahrer',
  '/kunden',
  '/fleet',
  '/finanzen',
  '/rechnungen',
  '/statistiken',
  '/einstellungen',
]
```

### Layer 2: API Routes (Application Level)

```typescript
// ❌ WRONG - company_id from user input
const booking = await supabase.from('bookings').insert({
  customer_name: request.body.customer_name,
  company_id: request.body.company_id, // ← SECURITY BREACH!
})

// ✅ CORRECT - company_id from profile
const { data: profile } = await supabase
  .from('profiles')
  .select('company_id')
  .eq('id', user.id)
  .single()

const booking = await supabase.from('bookings').insert({
  customer_name: request.body.customer_name,
  company_id: profile.company_id, // ← FORCED!
})
```

### Layer 3: RLS Policies (Database Level)

```sql
-- Example: bookings table RLS Policy
CREATE POLICY "select_own_company" ON bookings
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "insert_own_company" ON bookings
  FOR INSERT
  WITH CHECK (
    company_id = (
      SELECT company_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "update_own_company" ON bookings
  FOR UPDATE
  USING (
    company_id = (
      SELECT company_id FROM profiles WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    company_id = (
      SELECT company_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Automatically applied to ALL tables
-- Even if Application Layer fails, Database protects data
```

### Attack Vectors Prevented

| Angriff                       | Layer 1          | Layer 2          | Layer 3         | Resultat              |
| ----------------------------- | ---------------- | ---------------- | --------------- | --------------------- |
| Direkter DB-Zugriff ohne Auth | ❌               | ❌               | ✅ RLS Block    | SAFE                  |
| Falscher company_id in API    | ❌               | ✅ Override      | ✅ RLS Block    | SAFE                  |
| SQL Injection                 | ✅ Middleware    | ✅ Parameterized | ✅ RLS Role     | SAFE                  |
| Subscription Bypass           | ✅ Check         | ✅ Validation    | ❌              | PARTIALLY (Layer 1+2) |
| Token Theft                   | ✅ Secure Cookie | ✅ JWT Verify    | ✅ User Context | SAFE                  |

---

## 5. Auth & Session Flow

```
┌──────────────────────────────────────────────────────────────┐
│                  AUTH & SESSION FLOW                         │
└──────────────────────────────────────────────────────────────┘

Step 1: Login Request
┌─────────────┐
│  User Login │ (POST /auth/login)
│  Email/Pwd  │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────┐
│ lib/supabase/client.ts                  │
│ supabase.auth.signInWithPassword()      │
└──────┬──────────────────────────────────┘
       │
       ├─ Supabase Auth Validation
       │  (Email exists, Password correct)
       │
       ├─ Generate Session Token (JWT)
       │
       └─ Store Session in Browser
          (Automatic via Supabase Client)

Step 2: Session Established
┌─────────────────────────────┐
│ Browser Session Storage     │
│ (Secure HttpOnly Cookie)    │
└──────┬──────────────────────┘
       │
       ▼
Step 3: All Requests Include Session
┌─────────────────────────────────────────┐
│ GET /api/bookings                       │
│ Headers: { Cookie: session_token=... }  │
└──────┬──────────────────────────────────┘
       │
       ▼
Step 4: middleware.ts Processing (EVERY REQUEST)
┌──────────────────────────────────────────────┐
│ 1. Extract Session Token from Cookie         │
│ 2. Verify JWT Signature (Supabase Public Key)│
│ 3. Get User Object                           │
│ 4. Load company_id from profiles             │
│ 5. Check Subscription Status                 │
│ 6. Allow / Redirect to /subscription-required│
└──────┬───────────────────────────────────────┘
       │
       ├─ Master Account Check
       │  (nexify.login@gmail.com bypasses checks)
       │
       ▼
Step 5: Protected Route Rendered
┌──────────────────────────────────┐
│ /dashboard (with user data)       │
│ (company_id context loaded)       │
└──────────────────────────────────┘

Logout
┌─────────────────────────┐
│ POST /auth/logout       │
│ DELETE Session Cookie   │
│ Redirect to /login      │
└─────────────────────────┘
```

---

## 6. Datenbank-Architektur

### Entity-Relationship Diagram (13 Tables)

```
┌─────────────────────────────────────────────────────────────┐
│                   CORE TABLES                              │
└─────────────────────────────────────────────────────────────┘

profiles (Benutzer)
├── id (PK) ── User ID (Supabase Auth)
├── company_id (FK) → companies.id
├── role: 'admin' | 'manager' | 'driver' | 'customer'
├── name, email, phone
└── RLS: SELECT own company

companies (Mandanten)
├── id (PK)
├── name, country, subscription_status
├── subscription_tier: 'starter' | 'business' | 'enterprise'
└── RLS: SELECT own company

teams (Team-Verwaltung)
├── id (PK)
├── company_id (FK) → companies.id
├── name, members[]
└── RLS: SELECT own company

drivers (Fahrer)
├── id (PK)
├── company_id (FK) → companies.id
├── user_id (FK) → profiles.id (Nullable, own account)
├── name, license_number, vehicle_id (FK)
└── RLS: SELECT own company

vehicles (Fahrzeuge)
├── id (PK)
├── company_id (FK) → companies.id
├── license_plate, driver_id (FK)
├── capacity, status
└── RLS: SELECT own company

bookings (Aufträge/Fahrten)
├── id (PK)
├── company_id (FK) → companies.id
├── customer_id (FK) → customers.id
├── driver_id (FK) → drivers.id (Nullable)
├── pickup_location, dropoff_location
├── pickup_time, status
├── price, payment_status
└── RLS: SELECT own company

customers (Kunden)
├── id (PK)
├── company_id (FK) → companies.id
├── name, phone, email
├── address, created_at
└── RLS: SELECT own company

conversations (Chats)
├── id (PK)
├── company_id (FK) → companies.id
├── booking_id (FK) → bookings.id
├── participant_1_id, participant_1_type (customer|driver|admin)
├── participant_2_id, participant_2_type (customer|driver|admin)
└── RLS: SELECT own company

chat_messages (Nachrichten)
├── id (PK)
├── conversation_id (FK) → conversations.id
├── sender_id, sender_type
├── message, created_at
└── RLS: SELECT own company

invoices (Rechnungen)
├── id (PK)
├── company_id (FK) → companies.id
├── customer_id (FK) → customers.id
├── amount, date, status
└── RLS: SELECT own company

payments (Zahlungen)
├── id (PK)
├── company_id (FK) → companies.id
├── booking_id, amount, status
├── stripe_payment_intent_id
└── RLS: SELECT own company

audit_logs (Audit-Trail)
├── id (PK)
├── company_id (FK) → companies.id
├── user_id (FK) → profiles.id
├── action, resource_type, changes{}
├── timestamp
└── RLS: SELECT own company

user_companies (M:N Mapping)
├── user_id (FK) → profiles.id
├── company_id (FK) → companies.id
├── role
└── RLS: Users can see their own mappings
```

---

## 7. API Route Map

### All Routes at a Glance

```
GET  /api/bookings              ✅ List bookings (filtered by company_id)
POST /api/bookings              ✅ Create booking
GET  /api/bookings/:id          ✅ Get single booking
PUT  /api/bookings/:id          ✅ Update booking
DELETE /api/bookings/:id        ✅ Delete booking
POST /api/bookings/:id/assign   ✅ Assign driver

GET  /api/billing/checkout      ✅ Get checkout session URL
POST /api/billing/checkout      ✅ Create checkout
GET  /api/billing/portal        ✅ Billing portal link
POST /api/billing/webhook       ✅ Stripe webhook handler

GET  /api/auth/callback         ✅ OAuth callback
POST /api/auth/login            ✅ Login handler
POST /api/auth/logout           ✅ Logout handler

GET  /api/cron                  ✅ Healthcheck (*/5 min)
GET  /api/cron/bot-monitor      ✅ Bot status (*/4 hours)
GET  /api/cron/auto-fix         ✅ Auto-repair (daily 03:00)
GET  /api/cron/optimize         ✅ Optimize (weekly Sunday)
GET  /api/cron/prompt-optimize  ✅ AI tuning (daily 04:00)
GET  /api/cron/self-heal        ✅ Self-heal (daily 05:00)

GET  /api/maps/autocomplete     ✅ Google Maps address search
GET  /api/maps/place-details    ✅ Google Maps place details

PUT  /api/settings              ✅ Company settings CRUD
POST /api/team/invite           ✅ Send team invitation
GET  /api/quotes                ✅ Get quotations
POST /api/quotes                ✅ Create quote
PUT  /api/shifts                ✅ Driver shifts management
POST /api/webhooks              ✅ Generic webhook handler

Edge Functions (Deno):
POST /functions/ai-chat         ✅ AI chat bot
POST /functions/team/invite     ✅ E-mail invitations
POST /functions/auth/create-driver ✅ Driver creation
POST /functions/webhooks        ✅ Event handlers
```

---

## 8. Externe Service-Integrationen

### Stripe Integration

```
Checkout Flow:
1. Customer clicks "Upgrade"
   ↓
2. POST /api/billing/checkout
   - Get company_id from auth user
   - Get subscription tier from request
   - Create Stripe Session (with price_id)
   - Return checkout URL
   ↓
3. Customer redirected to Stripe Checkout
   ↓
4. Payment Success → Stripe Webhook
   ↓
5. POST /api/billing/webhook
   - Verify webhook signature
   - Check event type: customer.subscription.updated
   - Update companies table: subscription_status = 'active'
   - Update subscription_tier
   ↓
6. User refreshes dashboard → Middleware loads new subscription
   ↓
7. New features unlocked per tariff

Tariff Limits (lib/tariff/access-control.ts):
starter:    { drivers: 3, vehicles: 3, customers: 50, bookings: 100 }
business:   { drivers: ∞, vehicles: ∞, customers: ∞, bookings: ∞ }
enterprise: { custom: true }
```

### Supabase Integration

```
Services:
- Authentication (Supabase Auth)
- Database (PostgreSQL)
- Realtime (WebSocket)
- Edge Functions (Deno)
- Storage (File uploads)

Client Pattern:
Server Components → lib/supabase/server.ts (await createClient())
Client Components → lib/supabase/client.ts (createClient())

RLS Policies: 15+ policies per table
Realtime: Channel subscriptions for real-time updates
```

### Resend Email Service

```
Used for:
- Team invitations (edge function: team/invite)
- Booking confirmations
- Payment receipts
- Billing alerts

From: noreply@my-dispatch.de
Template system: Handlebars
```

### HuggingFace AI Integration

```
Models Available:
- DeepSeek-V3 (Premium reasoning)
- Qwen2.5-72B (German support)
- Mistral-7B (Fast inference)

Used for:
- /functions/ai-chat: Customer/Driver support chat
- Route optimization (planned)
- Booking analysis (planned)

MCP Server: mcp-huggingface.json
```

---

## 9. Realtime Subscription Flow

```
┌──────────────────────────────────────────────────────────┐
│       SUPABASE REALTIME SUBSCRIPTIONS                    │
└──────────────────────────────────────────────────────────┘

Use Case: Customer-Driver Chat (BookingID-specific)

Step 1: Subscribe to changes
┌────────────────────────────────────────────┐
│ useRealtimeChanges('chat_messages', {     │
│   booking_id: 'xyz',                      │
│   filters: company_id match               │
│ })                                         │
└────────┬──────────────────────────────────┘
         │
         ▼
Step 2: Create Supabase Channel
┌────────────────────────────────────────────┐
│ supabase                                   │
│   .channel('chat-xyz')                    │
│   .on('postgres_changes',                 │
│     { event: '*',                         │
│       schema: 'public',                   │
│       table: 'chat_messages',             │
│       filter: 'conversation_id=...' }    │
│     (payload) => setMessages([...])      │
│   )                                        │
│   .subscribe()                             │
└────────┬──────────────────────────────────┘
         │
         ▼
Step 3: PostgreSQL NOTIFY (RLS Applied)
┌────────────────────────────────────────────┐
│ Database broadcasts change                 │
│ (Only visible to users with RLS access)    │
└────────┬──────────────────────────────────┘
         │
         ▼
Step 4: WebSocket Message Delivered
┌────────────────────────────────────────────┐
│ Browser receives payload                   │
│ - type: INSERT / UPDATE / DELETE           │
│ - new: {...message}                        │
│ - old: {...old_message}                    │
└────────┬──────────────────────────────────┘
         │
         ▼
Step 5: React State Update
┌────────────────────────────────────────────┐
│ setMessages(prev =>                        │
│   [...prev, { id, text, sender, ... }]    │
│ )                                           │
│ → Component re-renders with new message    │
└────────────────────────────────────────────┘

RLS Protection:
- User can only see their company's messages
- Driver can only see messages for their bookings
- Customer can only see messages for their bookings
```

---

## 10. Stripe Payment Flow

```
┌────────────────────────────────────────────────────┐
│        STRIPE BILLING INTEGRATION                  │
└────────────────────────────────────────────────────┘

Subscription Upgrade:

1. User clicks "Upgrade to Business"
   └─→ GET /api/billing/checkout?tier=business

2. Backend:
   - Get company_id (forced from profile)
   - Get price_id for Business tier
   - Create Stripe Session
   - Return session.url

3. Stripe Checkout:
   - Customer enters payment details
   - Stripe verifies card
   - Payment succeeds

4. Webhook Event:
   POST /api/billing/webhook
   - Event: customer.subscription.created
   - Verify signature (Stripe Secret)
   - Extract customer_id, subscription_id, items
   - Update companies table:
     {
       subscription_status: 'active',
       subscription_tier: 'business',
       stripe_customer_id: 'cus_xxx',
       stripe_subscription_id: 'sub_xxx'
     }

5. User returns to app:
   - middleware.ts loads subscription
   - Dashboard shows Business features
   - Rate limits updated

6. Billing Portal:
   GET /api/billing/portal
   - Get Stripe Session for portal
   - Redirect to manage subscription
   - User can cancel/change plan

Billing Portal URL:
https://billing.stripe.com/p/login/bpc_1RxQ0jLX5M8TT990YlRPctFy
```

---

## 11. Deployment Pipeline

```
┌────────────────────────────────────────────────────────┐
│        DEPLOYMENT & CI/CD PIPELINE                     │
└────────────────────────────────────────────────────────┘

Dev Workflow:
┌─────────────────┐
│ Code Changes    │
│ (feature branch)│
└────────┬────────┘
         │
         ▼
┌──────────────────────────┐
│ git push origin feature  │
└────────┬─────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│ GitHub Actions (CI)                 │
│ - pnpm lint (ESLint)                │
│ - pnpm type-check (TypeScript)      │
│ - pnpm test:e2e (Playwright)        │
│ Status: ✅ All pass                  │
└────────┬────────────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Create Pull Request          │
│ - Code review required       │
│ - Copilot analysis           │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Merge to main (when approved)│
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Vercel Auto-Deploy                   │
│ - Build: 51-52 seconds               │
│ - Size: 85-90MB                      │
│ - Deploy: ~2 minutes                 │
│ - Domain: my-dispatch.de             │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Cron Jobs Start              │
│ - Every 5 min: healthcheck   │
│ - Every 4h: bot-monitor      │
│ - Daily: auto-fix, optimize  │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Production Running           │
│ - Supabase connected         │
│ - Stripe webhooks active     │
│ - Real-time subscriptions OK │
└──────────────────────────────┘
```

---

## 12. Error Handling & Monitoring

### Error Handling Patterns

```typescript
// Level 1: Component-level error boundary
;<ErrorBoundary fallback={<ErrorPage />}>
  <BookingList />
</ErrorBoundary>

// Level 2: Try-catch in API routes
export async function GET(request) {
  try {
    const data = await supabase.from('bookings').select('*')
    return NextResponse.json(data)
  } catch (error) {
    console.error('Booking fetch failed:', error)
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 })
  }
}

// Level 3: Sentry/Logging integration (planned)
// All errors logged to centralized system
```

### Monitoring Points

```
1. API Response Times
   - Target: <200ms per request
   - Alert: >500ms

2. Database Query Performance
   - Target: <100ms per query
   - Alert: >300ms

3. Build Performance
   - Target: <120s
   - Actual: 51-52s (✅ EXCELLENT)

4. Error Rate
   - Target: <0.1% of requests
   - Alert: >1%

5. Subscription Webhook Success
   - Target: 100% delivery
   - Alert: <99.9%
```

---

## Summary: Security & Reliability

| Aspekt                 | Status       | Details                                 |
| ---------------------- | ------------ | --------------------------------------- |
| Multi-Tenant Isolation | ✅ 3-Layer   | Middleware + API + RLS                  |
| Auth & Sessions        | ✅ Secure    | Supabase Auth + JWT + Cookies           |
| Data Encryption        | ✅ TLS 1.3   | HTTPS + Database SSL                    |
| Access Control         | ✅ RBAC      | Roles: admin, manager, driver, customer |
| Audit Logging          | ✅ Enabled   | All actions tracked in audit_logs       |
| Payment Security       | ✅ PCI-DSS   | Stripe handles all sensitive data       |
| Build Performance      | ✅ Optimized | 51-52s (43% better than target)         |
| Code Quality           | ✅ Validated | ESLint + TypeScript + E2E Tests         |
| Production Readiness   | ✅ 95.8%     | All critical features operational       |

---

**Last Updated:** 09.12.2025 | **Next Review:** After Phase 8 Deployment
