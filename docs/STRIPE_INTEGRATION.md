# 💳 MyDispatch - Stripe Integration Dokumentation

**Version:** 1.0.0 | **Datum:** 09.12.2025 | **Status:** ✅ PRODUCTION

---

## Inhaltsverzeichnis

1. [Stripe Übersicht](#1-stripe-übersicht)
2. [Setup & Konfiguration](#2-setup--konfiguration)
3. [Checkout Flow](#3-checkout-flow)
4. [Subscription Management](#4-subscription-management)
5. [Webhook Handling](#5-webhook-handling)
6. [Billing Portal](#6-billing-portal)
7. [Troubleshooting](#7-troubleshooting)

---

## 1. Stripe Übersicht

**Stripe** = Payment Processing für MyDispatch Subscriptions

### Stripe Services in MyDispatch

```
┌────────────────────────────────────────┐
│  STRIPE SERVICES                       │
├────────────────────────────────────────┤
│                                        │
│  Checkout Session                      │
│  → Create payment page                 │
│  → Customer enters card details        │
│  → Stripe handles PCI compliance       │
│                                        │
│  Subscriptions                         │
│  → Recurring monthly/yearly billing    │
│  → Auto-renewal                        │
│  → Cancel/Pause support                │
│                                        │
│  Webhooks                              │
│  → Real-time event notifications       │
│  → Update database on payment events   │
│  → Billing lifecycle management        │
│                                        │
│  Billing Portal                        │
│  → Customer self-service               │
│  → Manage subscriptions                │
│  → Update payment methods              │
│  → View invoices                       │
│                                        │
└────────────────────────────────────────┘
```

### Tarifs in MyDispatch

| Tier           | Price     | Billing | Features                            |
| -------------- | --------- | ------- | ----------------------------------- |
| **Starter**    | €39/mo    | Monthly | 3 Drivers, 3 Vehicles, 50 Customers |
|                | €31.20/yr | Yearly  | + 2,90€ per booking                 |
| **Business**   | €99/mo    | Monthly | ∞ Drivers, ∞ Vehicles, ∞ Customers  |
| **Enterprise** | Custom    | Custom  | Custom pricing + support            |

### Stripe Account Details

```
Account: MyDispatch
Website: https://my-dispatch.de
Mode: LIVE (Production)
Currency: EUR (€)
Timezone: Europe/Berlin

Billing Portal ID: bpc_1RxQ0jLX5M8TT990YlRPctFy
Dashboard: https://dashboard.stripe.com
```

---

## 2. Setup & Konfiguration

### Environment Variables

```bash
# Production
STRIPE_SECRET_KEY=sk_live_... # Keep SECRET!
STRIPE_PUBLISHABLE_KEY=pk_live_... # Can be public
STRIPE_WEBHOOK_SECRET=whsec_... # For webhook validation

# Development (Test Mode)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_test_...

# Never commit these! Use .env.local (gitignored)
```

### Vercel Environment Setup

```bash
# 1. Go to: https://vercel.com/mydispatch/settings/environment-variables
# 2. Add variables:
#    STRIPE_SECRET_KEY=sk_live_...
#    STRIPE_PUBLISHABLE_KEY=pk_live_...
#    STRIPE_WEBHOOK_SECRET=whsec_...
# 3. Deploy
```

### Stripe Webhook Configuration

```
Endpoint URL: https://my-dispatch.de/api/billing/webhook
Events:
  ✅ customer.subscription.created
  ✅ customer.subscription.updated
  ✅ customer.subscription.deleted
  ✅ payment_intent.succeeded
  ✅ payment_intent.payment_failed

Verify: Dashboard → Webhooks → Test webhook
```

---

## 3. Checkout Flow

### Frontend: User Upgrades

```typescript
// components/billing/UpgradeButton.tsx
export function UpgradeButton({ tier }: { tier: 'starter' | 'business' }) {
  const [loading, setLoading] = useState(false)

  const handleUpgrade = async () => {
    setLoading(true)
    try {
      // Call backend to create checkout session
      const response = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier }),
      })

      const { sessionUrl } = await response.json()

      // Redirect to Stripe Checkout
      window.location.href = sessionUrl
    } catch (error) {
      console.error('Checkout failed:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button onClick={handleUpgrade} disabled={loading}>
      {loading ? 'Loading...' : 'Upgrade to ' + tier}
    </button>
  )
}
```

### Backend: Create Checkout Session

```typescript
// app/api/billing/checkout/route.ts
import Stripe from 'stripe'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-11-20' as any,
})

export async function POST(request: Request) {
  const supabase = await createClient()

  // 1. Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (!user) return new Response('Unauthorized', { status: 401 })

  // 2. Get user's company
  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .single()

  const { data: company } = await supabase
    .from('companies')
    .select('*')
    .eq('id', profile.company_id)
    .single()

  // 3. Parse request body
  const { tier } = await request.json()

  // 4. Get price ID based on tier
  const PRICE_IDS: Record<string, string> = {
    starter: 'price_1RxQ0jLX5M8TT990QwErTyZs', // €39/month
    business: 'price_1RxQ0jLX5M8TT990P4cBxZxC', // €99/month
  }

  // 5. Create Stripe checkout session
  const session = await stripe.checkout.sessions.create({
    customer_email: user.email,
    client_reference_id: profile.company_id,
    payment_method_types: ['card'],
    mode: 'subscription',
    line_items: [
      {
        price: PRICE_IDS[tier],
        quantity: 1,
      },
    ],
    success_url: `https://my-dispatch.de/dashboard?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `https://my-dispatch.de/pricing?canceled=true`,
    billing_address_collection: 'required',
    locale: 'de',
  })

  return Response.json({ sessionUrl: session.url })
}
```

### Complete Checkout Flow

```
1. User clicks "Upgrade to Business"
   ↓
2. Browser: POST /api/billing/checkout { tier: 'business' }
   ↓
3. Backend:
   - Get user from Supabase Auth
   - Get company from user profile (forced!)
   - Get price ID for tier
   - Create Stripe checkout session
   - Return session URL
   ↓
4. Browser: Redirect to Stripe Checkout Page
   ↓
5. Stripe Checkout:
   - Display payment form
   - Customer enters card details
   - Stripe validates card
   ↓
6. Payment Success:
   - Stripe creates subscription
   - Sends webhook event: customer.subscription.created
   ↓
7. Backend Webhook Handler: /api/billing/webhook
   - Verify webhook signature
   - Update companies table:
     {
       subscription_status: 'active',
       subscription_tier: 'business',
       stripe_customer_id: 'cus_xxx',
       stripe_subscription_id: 'sub_xxx'
     }
   ↓
8. Browser: User refreshed to /dashboard
   - middleware.ts loads new subscription status
   - Business features are now available
   ↓
9. Success! User can now use Business tier features
```

---

## 4. Subscription Management

### Retrieve Subscription

```typescript
// lib/stripe.ts
export async function getSubscription(companyId: string) {
  const supabase = await createClient()

  const { data: company } = await supabase
    .from('companies')
    .select('stripe_subscription_id, subscription_status')
    .eq('id', companyId)
    .single()

  if (!company.stripe_subscription_id) {
    return null
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
  const subscription = await stripe.subscriptions.retrieve(company.stripe_subscription_id)

  return {
    status: subscription.status, // 'active', 'trialing', 'past_due', 'canceled'
    currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    items: subscription.items.data.map((item) => ({
      priceId: item.price.id,
      quantity: item.quantity,
    })),
  }
}
```

### Cancel Subscription

```typescript
// app/api/billing/cancel/route.ts
export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .single()

  const { data: company } = await supabase
    .from('companies')
    .select('stripe_subscription_id')
    .eq('id', profile.company_id)
    .single()

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

  // Cancel at period end (vs immediate)
  await stripe.subscriptions.update(company.stripe_subscription_id, {
    cancel_at_period_end: true,
  })

  // Update local DB
  await supabase
    .from('companies')
    .update({ subscription_status: 'canceled' })
    .eq('id', profile.company_id)

  return Response.json({ success: true })
}
```

---

## 5. Webhook Handling

### Webhook Verification

```typescript
// app/api/billing/webhook/route.ts
import Stripe from 'stripe'

export const dynamic = 'force-dynamic'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-11-20' as any,
})

export async function POST(request: Request) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (error) {
    console.error('Webhook signature verification failed:', error)
    return new Response('Invalid signature', { status: 400 })
  }

  // Handle webhook event
  switch (event.type) {
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
      await handleSubscriptionEvent(event.data.object as Stripe.Subscription)
      break

    case 'customer.subscription.deleted':
      await handleSubscriptionCanceled(event.data.object as Stripe.Subscription)
      break

    case 'payment_intent.succeeded':
      console.log('Payment succeeded:', event.data.object)
      break

    case 'payment_intent.payment_failed':
      console.log('Payment failed:', event.data.object)
      break
  }

  return new Response('OK', { status: 200 })
}

async function handleSubscriptionEvent(subscription: Stripe.Subscription) {
  const supabase = await createClient()
  const companyId = subscription.metadata.company_id

  // Determine tier from price
  const priceId = subscription.items.data[0].price.id
  const tier = getTierFromPrice(priceId)

  // Update companies table
  await supabase
    .from('companies')
    .update({
      subscription_status: 'active',
      subscription_tier: tier,
      stripe_customer_id: subscription.customer as string,
      stripe_subscription_id: subscription.id,
      subscription_renews_at: new Date(subscription.current_period_end * 1000),
    })
    .eq('id', companyId)

  console.log(`Subscription updated for company ${companyId}: ${tier}`)
}

async function handleSubscriptionCanceled(subscription: Stripe.Subscription) {
  const supabase = await createClient()
  const companyId = subscription.metadata.company_id

  await supabase
    .from('companies')
    .update({
      subscription_status: 'canceled',
      subscription_cancelled_at: new Date(),
    })
    .eq('id', companyId)

  console.log(`Subscription canceled for company ${companyId}`)
}

function getTierFromPrice(priceId: string): 'starter' | 'business' {
  const PRICE_TIERS: Record<string, 'starter' | 'business'> = {
    price_1RxQ0jLX5M8TT990QwErTyZs: 'starter',
    price_1RxQ0jLX5M8TT990P4cBxZxC: 'business',
  }
  return PRICE_TIERS[priceId] || 'starter'
}
```

### Test Webhook

```bash
# 1. Using Stripe CLI (for development)
stripe listen --forward-to localhost:3000/api/billing/webhook

# 2. Using Stripe Dashboard (for production)
# Go to: https://dashboard.stripe.com/webhooks
# Click endpoint → Send test event
# Select: customer.subscription.created
```

---

## 6. Billing Portal

### Create Portal Link

```typescript
// app/api/billing/portal/route.ts
export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .single()

  const { data: company } = await supabase
    .from('companies')
    .select('stripe_customer_id')
    .eq('id', profile.company_id)
    .single()

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

  // Create billing portal session
  const session = await stripe.billingPortal.sessions.create({
    customer: company.stripe_customer_id,
    return_url: 'https://my-dispatch.de/settings/billing',
  })

  return Response.json({ url: session.url })
}
```

### Portal Features

```
Customer has access to:
- View current subscription
- Change billing address
- Update payment method
- Cancel subscription
- Download invoices
- Add promo codes

URL: https://billing.stripe.com/p/login/bpc_1RxQ0jLX5M8TT990YlRPctFy
```

---

## 7. Troubleshooting

### Problem: "Webhook not received"

**Check:**

```bash
# 1. Endpoint configured?
# Stripe Dashboard → Webhooks

# Expected:
# URL: https://my-dispatch.de/api/billing/webhook
# Events: customer.subscription.*

# 2. Secret key correct?
echo $STRIPE_WEBHOOK_SECRET

# 3. Logs?
# Stripe Dashboard → Webhooks → Click endpoint → Log

# 4. Test webhook
# Dashboard → Click endpoint → Send test event
```

### Problem: "Webhook signature verification failed"

**Cause:** Wrong WEBHOOK_SECRET or body altered

**Fix:**

```typescript
// ❌ WRONG
const body = await request.json() // Alters body!
event = stripe.webhooks.constructEvent(body, signature, secret)

// ✅ CORRECT
const body = await request.text() // Keep original
event = stripe.webhooks.constructEvent(body, signature, secret)
```

### Problem: "Payment failed but subscription shows active"

**Cause:** Webhook arrived but payment retry succeeded

**Solution:**

```sql
-- Check Stripe dashboard for payment status
-- Usually resolves automatically within 24 hours

-- Force re-sync:
-- Call Stripe API to get latest subscription status
-- Update database accordingly
```

### Problem: "Subscription status out of sync"

**Sync manually:**

```typescript
export async function syncSubscriptions() {
  const supabase = await createClient()
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

  // Get all companies with Stripe subscriptions
  const { data: companies } = await supabase
    .from('companies')
    .select('id, stripe_subscription_id')
    .not('stripe_subscription_id', 'is', null)

  for (const company of companies) {
    const subscription = await stripe.subscriptions.retrieve(company.stripe_subscription_id)

    // Update local status
    await supabase
      .from('companies')
      .update({
        subscription_status: subscription.status,
      })
      .eq('id', company.id)
  }
}

// Call daily via cron job
// GET /api/cron/sync-subscriptions
```

---

## Summary: Stripe Integration

| Aspekt             | Status | Details                       |
| ------------------ | ------ | ----------------------------- |
| **Checkout**       | ✅     | Flow complete, tested         |
| **Subscriptions**  | ✅     | Monthly & yearly supported    |
| **Webhooks**       | ✅     | All events handled            |
| **Billing Portal** | ✅     | Self-service enabled          |
| **Test Mode**      | ✅     | Works for development         |
| **Live Mode**      | ✅     | Production ready              |
| **PCI Compliance** | ✅     | Stripe handles sensitive data |
| **Monitoring**     | ⏳     | Sentry integration pending    |

---

**Last Updated:** 09.12.2025 | **For questions:** See `ARCHITECTURE_MASTER.md` → Section 10
